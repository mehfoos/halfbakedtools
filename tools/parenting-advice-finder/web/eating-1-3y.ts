// Eating and mealtimes, 1–3 years (first to third birthday): what public health and professional bodies advise parents
// about fussy eating and mealtimes. Which foods to give is not covered here.
// 6 Dec 2026: FIRST PASS by Claude (Opus 5.5) under the owner's delegation of parenting review calls (5 Dec 2026);
// INDEPENDENT CHECK by a separate session (Opus 5.5, 6 Dec 2026; project file parenting/1-3y/eating-1-3y-independent-check.md),
// applied the same day. Not on any page yet. Every tick was matched by program to the owner's copy; the
// exact words are in the project file parenting/1-3y/eating-1-3y-first-pass-quotes.md. This file is generated: change
// parenting/1-3y/scripts/build_eating.py (project files), not this file.
// 2 Jan 2027: edited here by hand, not by the build script: M11 has the words and bodies of home safety C3, and
// KidsHealth (New Zealand) is the thirteenth body, counted by its own sentences only (project file
// parenting/review-fixes-4-6/evidence_1_3y.py).
// Bodies: twelve before that (NHS, Ireland's HSE, the American Academy of Pediatrics, the Canadian Paediatric Society, Raising
// Children Network, the Spanish Paediatric Association, Santé publique France, Germany's National Centre for Early
// Prevention (added 7 Dec 2026, its mealtimes page read as for babies and young children, as its sleep page),
// Sweden's 1177, Health New Zealand's book, Singapore's Health Promotion Board (its dinner-table page, added 12 Dec 2026
// as "no age given" after the 3–5 years eating check) and UNICEF). Singapore's fussy-eater page is about babies starting solids; Denmark's book was not read for this topic.
// Age (safeguard for wide bands, owner's decision of 6 Dec 2026, applied as in behaviour-1-3y.ts): Raising Children
// Network by its "Suitable for" labels; HSE's mealtime page 1 to 4 years, its fussy eating page no age; AAP toddler
// pages as toddlers, its general nutrition pages as young children; CPS young children; 1177 mainly 1 to 10 years
// (its page says so); Spain's "Mi niño no come" as young children (its "from 2 years" is a reason, not the page's
// range, as with the onset rule), its second-year page 1 to 2 years; Raising Children Network's family meals page 2 to 18; Santé publique France 1 to 2 years; UNICEF toddlers; Health New Zealand's 1 to 2
// years chapter. The NHS page as toddlers.
// Calls (for ../DECISIONS.md): one "Bodies differ" point, R6b (praise for eating, for 2-year-olds: NHS, HSE, Singapore's HPB, UNICEF v
// Raising Children Network, 1177); praise for trying (R6a) is agreed for 1-year-olds. M11 and H3 are safety-related.
// Limits: Brazil's handbook (18 months to 2 years: family meals, TV off) read only in the Drive text view and not
// counted. One AAP page is from 2012 (flagged).
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "AEP" | "SPF"
  | "NZFH" | "1177" | "HNZ" | "HPB" | "UNICEF"
  | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-fussy-eaters", "nhs-what-to-feed-young-children", "nhs-baby-toddler-safety"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-fussy-eating", "hse-mealtime-tips-1-4", "hse-my-child-2-5", "hse-food-choking", "hse-my-child-0-2"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-picky-eaters", "aap-toddler-food", "aap-food-hassles", "aap-fussy-eaters"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-picky-eater"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-fussy-eating", "rcn-toddler-not-eating", "rcn-messy-eating", "rcn-meals-with-toddlers", "rcn-healthy-eating-habits", "rcn-family-meals-tips", "rcn-choking-prevention"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-mi-nino-no-come", "aep-alimentacion-2-ano", "aep-comer-en-familia", "aep-guia-lesiones-2016"] },
  { code: "SPF", name: "Santé publique France", country: "France", refs: ["spf-alimentation-1-2"] },
  { code: "NZFH", name: "National Centre for Early Prevention", country: "Germany", refs: ["nzfh-essalltag"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-matlust", "se-1177-sakerhet"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-dinner-table"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-picky-eater"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-fussy-eating"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["AEP", "SPF", "NZFH", "1177"];

export type Section = "expect" | "roles" | "meals" | "new" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project file parenting/1-3y/scripts/build_behaviour.py): one point per line.
export const POINTS: Point[] = [
  {"id": "E1", "section": "expect", "text": "Fussy eating, such as refusing foods or eating very little, is common in toddlers and is a normal stage.", "says": {"NHS": ["nhs-fussy-eaters"], "HSE": ["hse-fussy-eating"], "AAP": ["aap-picky-eaters", "aap-food-hassles"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating", "rcn-toddler-not-eating"], "AEP": ["aep-mi-nino-no-come"], "NZFH": ["nzfh-essalltag"], "1177": ["se-1177-matlust"], "HNZ": ["healthnz-he7012"], "UNICEF": ["unicef-picky-eater"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "HNZ": "1 to 2 years", "KH": "no age given"}},
  {"id": "E2a", "section": "expect", "text": "How much a toddler eats can change a lot from day to day.", "says": {"CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "SPF": ["spf-alimentation-1-2"], "1177": ["se-1177-matlust"], "KH": ["kidshealth-fussy-eating"]}, "range": {"SPF": "1 to 2 years"}},
  {"id": "E2b", "section": "expect", "text": "Toddlers often seem less hungry than they were as babies, because they grow more slowly.", "says": {"AAP": ["aap-picky-eaters"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-toddler-not-eating"], "AEP": ["aep-mi-nino-no-come", "aep-alimentacion-2-ano"]}, "detail": {"CPS": "At around 2 years, most children start eating less.", "AEP": "From about 18 months (one page) or 2 years (another)."}},
  {"id": "E3", "section": "expect", "text": "Refusing food or choosing what to eat can be part of a toddler showing their independence.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-food-hassles"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating", "rcn-toddler-not-eating"], "AEP": ["aep-mi-nino-no-come"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "HNZ": "1 to 2 years", "KH": "no age given"}},
  {"id": "E4", "section": "expect", "text": "Look at what your child eats over a week rather than at one meal or one day.", "says": {"NHS": ["nhs-fussy-eaters"], "HSE": ["hse-fussy-eating"], "AAP": ["aap-food-hassles"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-toddler-not-eating", "rcn-meals-with-toddlers"], "1177": ["se-1177-matlust"]}, "range": {"HSE": "no age given"}},
  {"id": "E5", "section": "expect", "text": "If your child is growing well, has energy and seems well, they are probably eating enough.", "says": {"NHS": ["nhs-fussy-eaters"], "AAP": ["aap-fussy-eaters"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "AEP": ["aep-mi-nino-no-come"], "1177": ["se-1177-matlust"], "HNZ": ["healthnz-he7012"]}, "range": {"HNZ": "1 to 2 years"}},
  {"id": "R1", "section": "roles", "text": "You decide which healthy foods to offer; let your child decide how much to eat.", "says": {"HSE": ["hse-mealtime-tips-1-4"], "AAP": ["aap-picky-eaters", "aap-food-hassles"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-toddler-not-eating"], "AEP": ["aep-mi-nino-no-come", "aep-comer-en-familia"], "NZFH": ["nzfh-essalltag"], "1177": ["se-1177-matlust"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HNZ": "1 to 2 years", "KH": "no age given"}},
  {"id": "R2", "section": "roles", "text": "Don't force, pressure or nag your child to eat.", "says": {"NHS": ["nhs-fussy-eaters"], "HSE": ["hse-fussy-eating"], "AAP": ["aap-picky-eaters", "aap-food-hassles"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "AEP": ["aep-mi-nino-no-come", "aep-alimentacion-2-ano"], "SPF": ["spf-alimentation-1-2"], "NZFH": ["nzfh-essalltag"], "1177": ["se-1177-matlust"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-dinner-table"], "UNICEF": ["unicef-picky-eater"]}, "range": {"HSE": "no age given", "SPF": "1 to 2 years", "HNZ": "1 to 2 years", "HPB": "no age given"}},
  {"id": "R3", "section": "roles", "text": "Don't use food as a reward, bribe or punishment.", "says": {"NHS": ["nhs-fussy-eaters"], "HSE": ["hse-fussy-eating", "hse-mealtime-tips-1-4"], "AAP": ["aap-picky-eaters", "aap-food-hassles"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating", "rcn-toddler-not-eating"], "AEP": ["aep-mi-nino-no-come", "aep-comer-en-familia"], "NZFH": ["nzfh-essalltag"], "1177": ["se-1177-matlust"], "HNZ": ["healthnz-he7012"], "UNICEF": ["unicef-picky-eater"]}, "range": {"HNZ": "1 to 2 years"}},
  {"id": "R5", "section": "roles", "text": "Stay calm when your child fusses or refuses food.", "says": {"NHS": ["nhs-fussy-eaters"], "RCN": ["rcn-fussy-eating"], "1177": ["se-1177-matlust"], "HPB": ["hpb-dinner-table"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HPB": "no age given", "KH": "no age given"}},
  {"id": "R5b", "section": "roles", "text": "Don't give fussy eating a lot of attention: it can make it worse.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-food-hassles"], "RCN": ["rcn-fussy-eating"]}, "range": {"HSE": "no age given"}},
  {"id": "R4a", "section": "roles", "text": "If your child doesn't eat, take the food away calmly, without comment.", "says": {"NHS": ["nhs-fussy-eaters"], "HSE": ["hse-fussy-eating"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating", "rcn-toddler-not-eating"], "AEP": ["aep-mi-nino-no-come"], "HPB": ["hpb-dinner-table"]}, "range": {"HSE": "no age given", "HPB": "no age given"}},
  {"id": "R4b", "section": "roles", "text": "Don't make your child something else instead: wait until the next meal or snack.", "says": {"HSE": ["hse-mealtime-tips-1-4"], "AAP": ["aap-picky-eaters"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-toddler-not-eating", "rcn-healthy-eating-habits"], "AEP": ["aep-mi-nino-no-come"], "1177": ["se-1177-matlust"], "HPB": ["hpb-dinner-table"]}, "range": {"HPB": "no age given"}},
  {"id": "R6a", "section": "roles", "text": "Praise your child for trying food (agreed for 1-year-olds).", "says": {"HSE": ["hse-fussy-eating"], "HNZ": ["healthnz-he7012"]}, "range": {"HSE": "no age given", "HNZ": "1 to 2 years"}},
  {"id": "R6b", "section": "roles", "text": "Bodies differ on whether to praise a 2-year-old for eating, or not to praise how much they eat.", "says": {"NHS": ["nhs-fussy-eaters"], "HSE": ["hse-fussy-eating"], "RCN": ["rcn-family-meals-tips"], "1177": ["se-1177-matlust"], "HPB": ["hpb-dinner-table"], "UNICEF": ["unicef-picky-eater"]}, "differ": [{"text": "Praise your child for eating, even if they eat only a little.", "bodies": ["NHS", "HSE", "HPB", "UNICEF"]}, {"text": "Don't praise your child for eating or for how much they eat.", "bodies": ["RCN", "1177"]}], "range": {"HSE": "no age given", "RCN": "2 to 18 years", "HPB": "no age given"}, "detail": {"RCN": "Avoid saying things like 'Wow, well done, you're eating so much'; praise good manners instead.", "1177": "Show your child attention whether they eat 'well' or 'badly', and don't praise them for eating."}, "note": "The Canadian Paediatric Society says praise and encouragement help children develop food likes and dislikes, without saying what to praise. KidsHealth New Zealand says to praise at least one thing your child does at each meal, such as good sitting or exploring food."},
  {"id": "R7", "section": "roles", "text": "Give small portions, and offer more if your child wants it.", "says": {"NHS": ["nhs-fussy-eaters"], "HSE": ["hse-fussy-eating", "hse-mealtime-tips-1-4"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating", "rcn-toddler-not-eating"], "AEP": ["aep-mi-nino-no-come"], "1177": ["se-1177-matlust"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HNZ": "1 to 2 years", "KH": "no age given"}},
  {"id": "R8", "section": "roles", "text": "Offer simple choices between two or three healthy foods.", "says": {"CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HNZ": "1 to 2 years", "KH": "no age given"}},
  {"id": "M1", "section": "meals", "text": "Eat together as a family as often as you can.", "says": {"NHS": ["nhs-fussy-eaters"], "HSE": ["hse-fussy-eating", "hse-mealtime-tips-1-4"], "AAP": ["aap-picky-eaters", "aap-food-hassles"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-toddler-not-eating", "rcn-family-meals-tips"], "AEP": ["aep-alimentacion-2-ano", "aep-comer-en-familia"], "SPF": ["spf-alimentation-1-2"], "NZFH": ["nzfh-essalltag"], "1177": ["se-1177-matlust"], "HNZ": ["healthnz-he7012"], "UNICEF": ["unicef-picky-eater"], "KH": ["kidshealth-fussy-eating"]}, "range": {"SPF": "1 to 2 years", "HNZ": "1 to 2 years", "KH": "no age given"}},
  {"id": "M2", "section": "meals", "text": "Children learn by copying: let them see you eat and enjoy a variety of foods.", "says": {"NHS": ["nhs-fussy-eaters"], "HSE": ["hse-mealtime-tips-1-4"], "AAP": ["aap-food-hassles"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-toddler-not-eating"], "AEP": ["aep-mi-nino-no-come"], "NZFH": ["nzfh-essalltag"], "1177": ["se-1177-matlust"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-dinner-table"], "UNICEF": ["unicef-picky-eater"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HNZ": "1 to 2 years", "HPB": "no age given", "KH": "no age given"}},
  {"id": "M3", "section": "meals", "text": "Give your child the same food as the rest of the family.", "says": {"NHS": ["nhs-fussy-eaters"], "HSE": ["hse-mealtime-tips-1-4"], "AAP": ["aap-picky-eaters"], "RCN": ["rcn-toddler-not-eating"], "AEP": ["aep-alimentacion-2-ano"], "SPF": ["spf-alimentation-1-2"], "HNZ": ["healthnz-he7012"]}, "range": {"AEP": "second year of life", "SPF": "1 to 2 years", "HNZ": "1 to 2 years"}, "detail": {"SPF": "Adapting the texture and the amount.", "HNZ": "Small amounts, taking care with texture to prevent choking."}},
  {"id": "M5", "section": "meals", "text": "Keep mealtimes relaxed and pleasant.", "says": {"NHS": ["nhs-fussy-eaters"], "HSE": ["hse-mealtime-tips-1-4"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "AEP": ["aep-mi-nino-no-come"], "NZFH": ["nzfh-essalltag"], "1177": ["se-1177-matlust"], "KH": ["kidshealth-fussy-eating"]}, "range": {"KH": "no age given"}},
  {"id": "M4", "section": "meals", "text": "Turn off the TV and put away phones, tablets and toys at mealtimes.", "says": {"HSE": ["hse-fussy-eating", "hse-mealtime-tips-1-4"], "AAP": ["aap-picky-eaters", "aap-food-hassles"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating", "rcn-meals-with-toddlers", "rcn-family-meals-tips"], "AEP": ["aep-mi-nino-no-come"], "NZFH": ["nzfh-essalltag"], "1177": ["se-1177-matlust"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HNZ": "1 to 2 years", "KH": "no age given"}},
  {"id": "M7", "section": "meals", "text": "Have meals and snacks at about the same times each day.", "says": {"AAP": ["aap-food-hassles"], "RCN": ["rcn-toddler-not-eating"], "AEP": ["aep-mi-nino-no-come", "aep-comer-en-familia"], "SPF": ["spf-alimentation-1-2"], "1177": ["se-1177-matlust"]}, "range": {"SPF": "1 to 2 years"}},
  {"id": "M8", "section": "meals", "text": "Avoid snacks and drinks close to mealtimes, so your child comes to the table hungry.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-food-hassles"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "1177": ["se-1177-matlust"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-dinner-table"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "HNZ": "1 to 2 years", "HPB": "no age given", "KH": "no age given"}, "detail": {"1177": "Only water between meals if your child is thirsty.", "HNZ": "A gap of 1 to 2 hours before meals.", "KH": "A gap of at least 2 hours."}},
  {"id": "M8b", "section": "meals", "text": "Too much milk or other drinks can fill your child up and leave less room for food.", "says": {"HSE": ["hse-fussy-eating"], "CPS": ["cps-picky-eater"], "AEP": ["aep-mi-nino-no-come", "aep-alimentacion-2-ano"], "1177": ["se-1177-matlust"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "HNZ": "1 to 2 years", "KH": "no age given"}},
  {"id": "M9", "section": "meals", "text": "Don't leave meals until your child is too tired or too hungry to eat.", "says": {"NHS": ["nhs-fussy-eaters"], "RCN": ["rcn-toddler-not-eating"], "1177": ["se-1177-matlust"], "HNZ": ["healthnz-he7012"]}, "range": {"HNZ": "1 to 2 years"}},
  {"id": "M6", "section": "meals", "text": "Keep meals short: young children can't sit at the table for long.", "says": {"HSE": ["hse-fussy-eating"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "AEP": ["aep-mi-nino-no-come"], "1177": ["se-1177-matlust"], "HPB": ["hpb-dinner-table"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "HPB": "no age given", "KH": "no age given"}, "detail": {"HSE": "Finish after about 30 minutes.", "RCN": "About 20 minutes.", "1177": "15 minutes can be about right for small children.", "HPB": "No more than 30 minutes.", "KH": "Finish within 20 to 30 minutes."}},
  {"id": "M10", "section": "meals", "text": "Let your child feed themselves and explore food with their hands.", "says": {"HSE": ["hse-fussy-eating"], "RCN": ["rcn-toddler-not-eating"], "AEP": ["aep-mi-nino-no-come", "aep-alimentacion-2-ano"], "NZFH": ["nzfh-essalltag"], "1177": ["se-1177-matlust"]}, "range": {"HSE": "no age given"}},
  {"id": "M10b", "section": "meals", "text": "Expect mess, and try to stay calm about it.", "says": {"RCN": ["rcn-fussy-eating", "rcn-messy-eating"], "AEP": ["aep-alimentacion-2-ano"], "NZFH": ["nzfh-essalltag"], "KH": ["kidshealth-fussy-eating"]}, "range": {"AEP": "second year of life", "KH": "no age given"}},
  {"id": "M11", "section": "meals", "text": "Your child should sit down to eat: walking or running around while eating raises the risk of choking.", "says": {"RCN": ["rcn-meals-with-toddlers", "rcn-family-meals-tips", "rcn-choking-prevention"], "HNZ": ["healthnz-he7012"], "NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-my-child-2-5", "hse-food-choking", "hse-my-child-0-2"], "AEP": ["aep-guia-lesiones-2016"], "1177": ["se-1177-sakerhet"]}, "safety": true, "range": {"HNZ": "no age given"}, "detail": {"AEP": "Teach children not to play or laugh while eating, and don't let them run with food in their mouth."}},
  {"id": "E6", "section": "new", "text": "Keep offering foods your child has refused: it can take many tries before a child accepts a new food.", "says": {"NHS": ["nhs-fussy-eaters"], "HSE": ["hse-fussy-eating", "hse-mealtime-tips-1-4"], "AAP": ["aap-picky-eaters", "aap-food-hassles"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "AEP": ["aep-mi-nino-no-come"], "NZFH": ["nzfh-essalltag"], "1177": ["se-1177-matlust"], "HNZ": ["healthnz-he7012"], "UNICEF": ["unicef-picky-eater"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HNZ": "1 to 2 years", "KH": "no age given"}, "detail": {"HSE": "Up to 10 to 15 tries.", "AAP": "As many as 10 or more tastes.", "RCN": "10 to 15 tries, or even more.", "UNICEF": "More than 10 tries.", "KH": "10 to 15 tries."}},
  {"id": "N2", "section": "new", "text": "Offer a new or refused food alongside foods your child already likes.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-picky-eaters", "aap-fussy-eaters"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "HNZ": ["healthnz-he7012"]}, "range": {"HSE": "no age given", "HNZ": "1 to 2 years"}},
  {"id": "N3", "section": "new", "text": "Involve your child in shopping for and preparing food: children are more likely to eat what they helped make.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-picky-eaters", "aap-toddler-food"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating", "rcn-family-meals-tips"], "AEP": ["aep-comer-en-familia"], "1177": ["se-1177-matlust"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-dinner-table"], "UNICEF": ["unicef-picky-eater"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "HNZ": "1 to 2 years", "HPB": "no age given", "KH": "no age given"}},
  {"id": "N4", "section": "new", "text": "Try serving a food in a different way, for example raw instead of cooked, or in fun shapes.", "says": {"NHS": ["nhs-fussy-eaters", "nhs-what-to-feed-young-children"], "AAP": ["aap-picky-eaters"], "RCN": ["rcn-fussy-eating"], "NZFH": ["nzfh-essalltag"], "HNZ": ["healthnz-he7012"], "UNICEF": ["unicef-picky-eater"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HNZ": "1 to 2 years", "KH": "no age given"}},
  {"id": "N5", "section": "new", "text": "Eating with other children can encourage your child to try foods.", "says": {"NHS": ["nhs-fussy-eaters"], "HSE": ["hse-fussy-eating"], "RCN": ["rcn-fussy-eating"], "1177": ["se-1177-matlust"]}, "range": {"HSE": "no age given"}},
  {"id": "N6", "section": "new", "text": "If your child refuses one food, offer another from the same food group.", "says": {"AAP": ["aap-fussy-eaters"], "RCN": ["rcn-fussy-eating"], "1177": ["se-1177-matlust"], "HNZ": ["healthnz-he7012"]}, "range": {"HNZ": "1 to 2 years"}},
  {"id": "H1", "section": "help", "text": "Talk to your doctor, nurse or a dietitian if you are worried about your child's eating or growth.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-picky-eaters", "aap-food-hassles"], "RCN": ["rcn-toddler-not-eating"], "1177": ["se-1177-matlust"], "UNICEF": ["unicef-picky-eater"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "KH": "no age given"}},
  {"id": "H2", "section": "help", "text": "Get advice if food refusal, or eating only a very small range of foods, goes on for more than a couple of weeks (agreed for 1-year-olds).", "says": {"RCN": ["rcn-fussy-eating"], "HNZ": ["healthnz-he7012"]}, "range": {"HNZ": "1 to 2 years"}, "detail": {"RCN": "Only a very small range of foods, or no foods from whole food groups, for longer than a few weeks.", "HNZ": "Refusing food for longer than 2 weeks."}},
  {"id": "H3", "section": "help", "text": "If your child isn't eating and seems unwell, see a doctor.", "says": {"RCN": ["rcn-toddler-not-eating"], "1177": ["se-1177-matlust"]}, "safety": true, "detail": {"1177": "If your child isn't eating or drinking enough and seems unwell or listless."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "expect", theme: "normal", title: "Toddlers and food", intro: "What bodies describe as usual between the first and third birthdays. Ages are given where a body's page is only about part of that time." },
  { id: "roles", theme: "feeding", title: "Who decides what" },
  { id: "meals", theme: "feeding", title: "Mealtimes" },
  { id: "new", theme: "feeding", title: "Trying new foods" },
  { id: "help", theme: "help", title: "Eating" },
];

/** This topic, for the age page (themes.ts, and the 1–3 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "eating", title: "Eating and mealtimes", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: [],
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [12, 36];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "E1": {"NHS": [[12, 36]], "HSE": [null], "AAP": [[12, 36], [12, 72]], "CPS": [[12, 72]], "RCN": [[12, 48], [12, 72]], "AEP": [[12, 72]], "NZFH": [[0, 36]], "1177": [[12, 120]], "HNZ": [[12, 24]], "UNICEF": [[12, 36]], "KH": [null]},
  "E2a": {"CPS": [[12, 72]], "RCN": [[12, 72]], "SPF": [[12, 24]], "1177": [[12, 120]], "KH": [[12, 84]]},
  "E2b": {"AAP": [[12, 36]], "CPS": [[12, 72]], "RCN": [[12, 48]], "AEP": [[12, 24], [12, 72]]},
  "E3": {"HSE": [null], "AAP": [[12, 72]], "CPS": [[12, 72]], "RCN": [[12, 48], [12, 72]], "AEP": [[12, 72]], "HNZ": [[12, 24]], "KH": [null]},
  "E4": {"NHS": [[12, 36]], "HSE": [null], "AAP": [[12, 72]], "CPS": [[12, 72]], "RCN": [[12, 36], [12, 48]], "1177": [[12, 120]]},
  "E5": {"NHS": [[12, 36]], "AAP": [[12, 72]], "CPS": [[12, 72]], "RCN": [[12, 72]], "AEP": [[12, 72]], "1177": [[12, 120]], "HNZ": [[12, 24]]},
  "R1": {"HSE": [[12, 48]], "AAP": [[12, 36], [12, 72]], "CPS": [[12, 72]], "RCN": [[12, 48]], "AEP": [[0, 216], [12, 72]], "NZFH": [[0, 36]], "1177": [[12, 120]], "HNZ": [[12, 24]], "KH": [null]},
  "R2": {"NHS": [[12, 36]], "HSE": [null], "AAP": [[12, 36], [12, 72]], "CPS": [[12, 72]], "RCN": [[12, 72]], "AEP": [[12, 24], [12, 72]], "SPF": [[12, 24]], "NZFH": [[0, 36]], "1177": [[12, 120]], "HNZ": [[12, 24]], "HPB": [null], "UNICEF": [[12, 36]]},
  "R3": {"NHS": [[12, 36]], "HSE": [[12, 48], null], "AAP": [[12, 36], [12, 72]], "CPS": [[12, 72]], "RCN": [[12, 48], [12, 72]], "AEP": [[0, 216], [12, 72]], "NZFH": [[0, 36]], "1177": [[12, 120]], "HNZ": [[12, 24]], "UNICEF": [[12, 36]]},
  "R5": {"NHS": [[12, 36]], "RCN": [[12, 72]], "1177": [[12, 120]], "HPB": [null], "KH": [null]},
  "R5b": {"HSE": [null], "AAP": [[12, 72]], "RCN": [[12, 72]]},
  "R4a": {"NHS": [[12, 36]], "HSE": [null], "CPS": [[12, 72]], "RCN": [[12, 48], [12, 72]], "AEP": [[12, 72]], "HPB": [null]},
  "R4b": {"HSE": [[12, 48]], "AAP": [[12, 36]], "CPS": [[12, 72]], "RCN": [[12, 48], [12, 96]], "AEP": [[12, 72]], "1177": [[12, 120]], "HPB": [null]},
  "R6a": {"HSE": [null], "HNZ": [[12, 24]]},
  "R6b": {"NHS": [[12, 36]], "HSE": [null], "RCN": [[24, 216]], "1177": [[12, 120]], "HPB": [null], "UNICEF": [[12, 36]]},
  "R7": {"NHS": [[12, 36]], "HSE": [[12, 48], null], "CPS": [[12, 72]], "RCN": [[12, 48], [12, 72]], "AEP": [[12, 72]], "1177": [[12, 120]], "HNZ": [[12, 24]], "KH": [null]},
  "R8": {"CPS": [[12, 72]], "RCN": [[12, 72]], "HNZ": [[12, 24]], "KH": [null]},
  "M1": {"NHS": [[12, 36]], "HSE": [[12, 48], null], "AAP": [[12, 36], [12, 72]], "CPS": [[12, 72]], "RCN": [[12, 48], [24, 216]], "AEP": [[0, 216], [12, 24]], "SPF": [[12, 24]], "NZFH": [[0, 36]], "1177": [[12, 120]], "HNZ": [[12, 24]], "UNICEF": [[12, 36]], "KH": [null]},
  "M2": {"NHS": [[12, 36]], "HSE": [[12, 48]], "AAP": [[12, 72]], "CPS": [[12, 72]], "RCN": [[12, 48]], "AEP": [[12, 72]], "NZFH": [[0, 36]], "1177": [[12, 120]], "HNZ": [[12, 24]], "HPB": [null], "UNICEF": [[12, 36]], "KH": [null]},
  "M3": {"NHS": [[12, 36]], "HSE": [[12, 48]], "AAP": [[12, 36]], "RCN": [[12, 48]], "AEP": [[12, 24]], "SPF": [[12, 24]], "HNZ": [[12, 24]]},
  "M5": {"NHS": [[12, 36]], "HSE": [[12, 48]], "CPS": [[12, 72]], "RCN": [[12, 72]], "AEP": [[12, 72]], "NZFH": [[0, 36]], "1177": [[12, 120]], "KH": [null]},
  "M4": {"HSE": [[12, 48], null], "AAP": [[12, 36], [12, 72]], "CPS": [[12, 72]], "RCN": [[12, 36], [12, 72], [24, 216]], "AEP": [[12, 72]], "NZFH": [[0, 36]], "1177": [[12, 120]], "HNZ": [[12, 24]], "KH": [null]},
  "M7": {"AAP": [[12, 72]], "RCN": [[12, 48]], "AEP": [[0, 216], [12, 72]], "SPF": [[12, 24]], "1177": [[12, 120]]},
  "M8": {"HSE": [null], "AAP": [[12, 72]], "CPS": [[12, 72]], "RCN": [[12, 72]], "1177": [[12, 120]], "HNZ": [[12, 24]], "HPB": [null], "KH": [null]},
  "M8b": {"HSE": [null], "CPS": [[12, 72]], "AEP": [[12, 24], [12, 72]], "1177": [[12, 120]], "HNZ": [[12, 24]], "KH": [null]},
  "M9": {"NHS": [[12, 36]], "RCN": [[12, 48]], "1177": [[12, 120]], "HNZ": [[12, 24]]},
  "M6": {"HSE": [null], "CPS": [[12, 72]], "RCN": [[12, 72]], "AEP": [[12, 72]], "1177": [[12, 120]], "HPB": [null], "KH": [null]},
  "M10": {"HSE": [null], "RCN": [[12, 48]], "AEP": [[12, 24], [12, 72]], "NZFH": [[0, 36]], "1177": [[12, 120]]},
  "M10b": {"RCN": [[12, 48], [12, 72]], "AEP": [[12, 24]], "NZFH": [[0, 36]], "KH": [null]},
  "M11": {"RCN": [[0, 60], [12, 36], [24, 216]], "HNZ": [[12, 24], null], "NHS": [[0, 60]], "HSE": [[0, 24], [24, 60], null], "AEP": [[12, 36]], "1177": [[0, 72]]},
  "E6": {"NHS": [[12, 36]], "HSE": [[12, 48], null], "AAP": [[12, 36], [12, 72]], "CPS": [[12, 72]], "RCN": [[12, 72]], "AEP": [[12, 72]], "NZFH": [[0, 36]], "1177": [[12, 120]], "HNZ": [[12, 24]], "UNICEF": [[12, 36]], "KH": [null]},
  "N2": {"HSE": [null], "AAP": [[12, 36], [12, 72]], "CPS": [[12, 72]], "RCN": [[12, 72]], "HNZ": [[12, 24]]},
  "N3": {"HSE": [null], "AAP": [[12, 36]], "CPS": [[12, 72]], "RCN": [[12, 72], [24, 216]], "AEP": [[0, 216]], "1177": [[12, 120]], "HNZ": [[12, 24]], "HPB": [null], "UNICEF": [[12, 36]], "KH": [null]},
  "N4": {"NHS": [[12, 36], [12, 60]], "AAP": [[12, 36]], "RCN": [[12, 72]], "NZFH": [[0, 36]], "HNZ": [[12, 24]], "UNICEF": [[12, 36]], "KH": [null]},
  "N5": {"NHS": [[12, 36]], "HSE": [null], "RCN": [[12, 72]], "1177": [[12, 120]]},
  "N6": {"AAP": [[12, 72]], "RCN": [[12, 72]], "1177": [[12, 120]], "HNZ": [[12, 24]]},
  "H1": {"HSE": [null], "AAP": [[12, 36], [12, 72]], "RCN": [[12, 48]], "1177": [[12, 120]], "UNICEF": [[12, 36]], "KH": [null]},
  "H2": {"RCN": [[12, 72]], "HNZ": [[12, 24]]},
  "H3": {"RCN": [[12, 48]], "1177": [[12, 120]]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [
  {"point": "E3", "body": "1177", "why": "its page is for another age (2 to 3 years)"},
];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {
  "E3": {"1177": {"spans": [[24, 36]]}},
};
// Points whose agreement holds for only part of 1 to 3 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"R6a": {"from": 12, "to": 24, "words": "agreed for 1-year-olds"}, "R6b": {"from": 24, "to": 36, "words": "2-year-old"}, "H2": {"from": 12, "to": 24, "words": "agreed for 1-year-olds"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aap-toddler-food", body: "AAP", flag: "no date shown" },
  { ref: "aap-fussy-eaters", body: "AAP", flag: "copyright 2012 (from an AAP book): older than 10 years" },
  { ref: "aep-mi-nino-no-come", body: "AEP", flag: "no date shown" },
  { ref: "aep-alimentacion-2-ano", body: "AEP", flag: "no date shown" },
  { ref: "aep-comer-en-familia", body: "AEP", flag: "no date shown" },
  { ref: "unicef-picky-eater", body: "UNICEF", flag: "no date shown" },
  { ref: "nzfh-essalltag", body: "NZFH", flag: "no date shown" },
  { ref: "aep-guia-lesiones-2016", body: "AEP", flag: "2016 edition: older than 10 years" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed 5 and
// 6 Dec 2026; ledger: project file parenting/1-3y/owner-copies-batch2.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
