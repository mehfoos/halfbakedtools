// Teeth, 13–17 years (13th to 18th birthday): what public health and professional bodies advise parents.
// First pass, 19 Dec 2026, by Claude (Opus 5.5, high effort), on the owner's ask of 19 Dec 2026 ("Eating and body
// image and teeth ... can probably be included"). Independent check to follow. Every tick was matched by program to
// the owner's copy; the exact words are in the project file parenting/13-18y/teeth-13-17y-first-pass-quotes.md. This
// file is generated: change parenting/13-18y/scripts/build_teeth.py and teeth_ev.py (project files), not this file.
// Scope: brushing and flossing, toothpaste and toothbrushes, sugary and fizzy drinks, smoking and vaping as they
// affect teeth, check-ups and sealants, mouthguards and knocked-out teeth, mouth piercings, wisdom teeth, and when to
// get help. Treatments are links only. Sections use the themes normal, teeth and help.
// Age rule for this band (brief, 19 Dec 2026): a page counts if its range covers all of 13–17 years, starts inside the
// band and runs to the 18th birthday or later, or lies wholly inside it; not if it starts before 13 and ends before 18.
// A page with no age, or with only words like "teen" or "adolescent", counts as "no age given".
// Safeguard for wide bands (owner's decision, 6 Dec 2026): SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Bodies: the NHS, Ireland's HSE, the American Academy of Pediatrics, the Canadian Paediatric Society, Raising Children
// Network, the Spanish Association of Paediatrics, Sweden's 1177 and KidsHealth NZ (its own sentences only).
// Calls (for ../DECISIONS.md; detail in the quotes file): the 5-12 years evidence is reused where its own age covers
// 13 to 17; Singapore HPB's and the AAP's young-children teeth pages and lines about helping a child brush are left
// out; M1, I1, P1 and H7 are safety-related (P1 and H7 rest on one body each).
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "AEP" | "1177"
  | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-childrens-teeth"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-childs-teeth"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-teen-dental-risks"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-healthy-teeth"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-tooth-decay", "rcn-teen-dental-care"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-cepillado-dientes"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-friska-tander", "se-1177-borsta-tander"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-teeth-5-to-18"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["AEP", "1177"];

export type Section = "normal" | "brushing" | "toothpaste" | "food" | "dentist" | "injuries" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/13-18y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "NB", "section": "normal", "text": "Many teenagers don't brush twice a day or floss every day.", "says": {"AAP": ["aap-teen-dental-risks"], "RCN": ["rcn-teen-dental-care"]}, "range": {"AAP": "no age given"}, "detail": {"RCN": "They may not see why it matters, or may just forget."}},
  {"id": "NW", "section": "normal", "text": "Wisdom teeth usually come through at the end of the teens or later.", "says": {"RCN": ["rcn-teen-dental-care"], "KH": ["kidshealth-teeth-5-to-18"]}, "detail": {"RCN": "Around 18 to 20 years. By 12, most children have all their other adult teeth.", "KH": "Between 17 and 25 years."}},
  {"id": "B1", "section": "brushing", "text": "Encourage your teen to brush their teeth twice a day.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "AAP": ["aap-teen-dental-risks"], "RCN": ["rcn-tooth-decay", "rcn-teen-dental-care"], "1177": ["se-1177-borsta-tander"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"HSE": "no age given", "AAP": "no age given", "1177": "no age given"}, "detail": {"RCN": "Talking about why brushing matters can be a good place to start."}},
  {"id": "B2", "section": "brushing", "text": "Brush last thing at night, before bed.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "1177": ["se-1177-borsta-tander"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"HSE": "no age given", "1177": "no age given"}, "detail": {"NHS": "And at least once more in the day.", "HSE": "For example, after breakfast and before bed.", "1177": "After breakfast and before bed."}},
  {"id": "B3", "section": "brushing", "text": "Brush for about 2 minutes.", "says": {"NHS": ["nhs-childrens-teeth"], "AAP": ["aap-teen-dental-risks"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"AAP": "no age given"}},
  {"id": "B7", "section": "brushing", "text": "Brush the outer and inner sides of the teeth, and along the gums.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "RCN": ["rcn-teen-dental-care"], "AEP": ["aep-cepillado-dientes"], "1177": ["se-1177-borsta-tander"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AEP": "no age given", "1177": "no age given"}, "detail": {"RCN": "And the chewing surfaces, one tooth at a time."}},
  {"id": "B14", "section": "brushing", "text": "Clean between the teeth with dental floss once a day.", "says": {"AAP": ["aap-teen-dental-risks"], "RCN": ["rcn-teen-dental-care"], "AEP": ["aep-cepillado-dientes"]}, "range": {"AAP": "no age given", "AEP": "no age given"}, "detail": {"RCN": "Once the teeth sit tightly against each other, with waxed floss.", "AEP": "From when the teeth touch each other."}},
  {"id": "T1", "section": "toothpaste", "text": "Use a fluoride toothpaste.", "says": {"NHS": ["nhs-childrens-teeth"], "AAP": ["aap-teen-dental-risks"], "RCN": ["rcn-teen-dental-care"], "AEP": ["aep-cepillado-dientes"], "1177": ["se-1177-borsta-tander"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"NHS": "no age given", "AAP": "no age given", "AEP": "no age given", "1177": "no age given"}},
  {"id": "T3", "section": "toothpaste", "text": "Teenagers can use a regular adult-strength fluoride toothpaste.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "RCN": ["rcn-teen-dental-care"]}, "range": {"HSE": "no age given"}, "detail": {"NHS": "From 7, 1,350 to 1,500 ppm fluoride. Check the box."}},
  {"id": "T2", "section": "toothpaste", "text": "Use a pea-sized amount of toothpaste.", "says": {"HSE": ["hse-childs-teeth"], "RCN": ["rcn-teen-dental-care"]}, "range": {"HSE": "no age given"}},
  {"id": "T5", "section": "toothpaste", "text": "Spit out the toothpaste after brushing.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "RCN": ["rcn-teen-dental-care"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"HSE": "no age given"}},
  {"id": "T4", "section": "toothpaste", "text": "Don't rinse with water after brushing: the fluoride left on the teeth keeps protecting them.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "RCN": ["rcn-teen-dental-care"], "1177": ["se-1177-borsta-tander"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"HSE": "no age given"}},
  {"id": "T7", "section": "toothpaste", "text": "Use a toothbrush with a small head and soft bristles.", "says": {"NHS": ["nhs-childrens-teeth"], "RCN": ["rcn-teen-dental-care"], "1177": ["se-1177-borsta-tander"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"NHS": "no age given", "1177": "no age given"}},
  {"id": "T12", "section": "toothpaste", "text": "Electric and manual toothbrushes both clean well, if they are used properly.", "says": {"RCN": ["rcn-teen-dental-care"], "AEP": ["aep-cepillado-dientes"]}, "range": {"AEP": "no age given"}, "detail": {"AEP": "It isn't clearly shown which cleans better."}},
  {"id": "T8", "section": "toothpaste", "text": "Replace the toothbrush every few months, or sooner when the bristles are worn.", "says": {"CPS": ["cps-healthy-teeth"], "RCN": ["rcn-teen-dental-care"], "AEP": ["aep-cepillado-dientes"]}, "range": {"CPS": "no age given", "AEP": "no age given"}, "detail": {"RCN": "Every 3 to 4 months.", "AEP": "Every 2 to 3 months."}},
  {"id": "T10", "section": "toothpaste", "text": "After brushing, rinse the toothbrush and let it dry in the air.", "says": {"CPS": ["cps-healthy-teeth"], "RCN": ["rcn-teen-dental-care"]}, "range": {"CPS": "no age given"}, "detail": {"CPS": "Without touching other toothbrushes.", "RCN": "Upright, in an open container."}},
  {"id": "F1", "section": "food", "text": "Keep sugary foods and drinks to a minimum, to protect your teen's teeth.", "says": {"HSE": ["hse-childs-teeth"], "AAP": ["aap-teen-dental-risks"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-tooth-decay", "rcn-teen-dental-care"], "1177": ["se-1177-friska-tander"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "1177": "no age given"}, "detail": {"HSE": "Keep sugary food and drinks to mealtimes.", "AAP": "Sugar and the bubbles in fizzy drinks, such as soda, coffee drinks and energy drinks, attack the teeth.", "RCN": "For example fruit juice, soft drinks and flavoured milk."}},
  {"id": "F2", "section": "food", "text": "Keep to regular meals and a few snacks a day, so the teeth get a rest in between.", "says": {"RCN": ["rcn-tooth-decay"], "1177": ["se-1177-friska-tander"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"1177": "no age given"}, "detail": {"RCN": "Leave 1½ to 2 hours between meals and snacks.", "1177": "Breakfast, lunch and dinner, and 1 to 3 snacks. Avoid nibbling to pass the time or for comfort.", "KH": "Limit snacks to 2 to 3 times a day."}},
  {"id": "F7", "section": "food", "text": "Water is the best drink for teeth.", "says": {"HSE": ["hse-childs-teeth"], "AAP": ["aap-teen-dental-risks"], "RCN": ["rcn-tooth-decay"], "1177": ["se-1177-friska-tander"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"HSE": "no age given", "AAP": "no age given", "1177": "no age given"}, "detail": {"HSE": "Milk or plain water.", "AAP": "Plain, still water with no added sugar.", "1177": "Milk or water with meals.", "KH": "Water and plain milk."}},
  {"id": "SV1", "section": "food", "text": "Smoking and vaping are bad for teeth and gums.", "says": {"AAP": ["aap-teen-dental-risks"], "RCN": ["rcn-teen-dental-care"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "Vaping, tobacco, nicotine and cannabis can cause dry mouth, gum irritation, stained teeth, bad breath and more tooth decay.", "RCN": "So are alcohol and other drugs."}},
  {"id": "V1", "section": "dentist", "text": "Take your teen for regular dental check-ups.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "AAP": ["aap-teen-dental-risks"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-tooth-decay", "rcn-teen-dental-care"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "CPS": "no age given"}, "detail": {"NHS": "As often as the dentist advises.", "AAP": "Check-ups and cleanings twice a year.", "CPS": "Every 6 months, unless your dental professional suggests otherwise.", "RCN": "Even if their teeth seem healthy. Dentists usually recommend every 6 to 12 months."}},
  {"id": "V5", "section": "dentist", "text": "Ask your dentist about sealants on the chewing surfaces of the back teeth: they help protect them from decay.", "says": {"NHS": ["nhs-childrens-teeth"], "RCN": ["rcn-teen-dental-care"]}, "range": {"NHS": "no age given"}},
  {"id": "M1", "section": "injuries", "text": "Make sure your teen wears a mouthguard for contact sports, to protect their teeth.", "says": {"AAP": ["aap-teen-dental-risks"], "KH": ["kidshealth-teeth-5-to-18"]}, "safety": true, "range": {"AAP": "no age given"}, "detail": {"AAP": "Every time, in practice and games, and for activities such as skateboarding, gymnastics and biking too. A custom-fitted guard from a dentist protects best.", "KH": "It protects the teeth and gums."}},
  {"id": "I1", "section": "injuries", "text": "If an adult tooth is knocked out, get your teen and the tooth to a dentist or emergency department as quickly as possible.", "says": {"AAP": ["aap-teen-dental-risks"], "KH": ["kidshealth-teeth-5-to-18"]}, "safety": true, "range": {"AAP": "no age given"}, "detail": {"AAP": "Keep the tooth in saliva or milk.", "KH": "Put the tooth back in its socket if you can. If you can't, keep it moist in your teen's mouth next to the cheek, or in a cup of milk."}},
  {"id": "P1", "section": "injuries", "text": "Mouth piercings can cause infections and damage the teeth and gums.", "says": {"AAP": ["aap-teen-dental-risks"]}, "safety": true, "range": {"AAP": "no age given"}, "detail": {"AAP": "If a piercing becomes infected, get medical care straight away. The safest choice for the teeth and gums is to avoid mouth piercings."}},
  {"id": "H3", "section": "help", "text": "If you're worried about your teen's teeth, see a dentist.", "says": {"AAP": ["aap-teen-dental-risks"], "RCN": ["rcn-tooth-decay"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "For example, signs of soreness or worn teeth, which can come from grinding.", "RCN": "For example, if you think they have tooth decay."}},
  {"id": "H7", "section": "help", "text": "If your teen seems generally unwell, for example with a fever or a swollen face, and you think a tooth problem may be the cause, see a dentist or GP, or go to a hospital emergency department straight away.", "says": {"RCN": ["rcn-tooth-decay"]}, "safety": true},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Teeth at this age", intro: "What bodies describe as usual between the 13th and 18th birthdays." },
  { id: "brushing", theme: "teeth", title: "Brushing and flossing" },
  { id: "toothpaste", theme: "teeth", title: "Toothpaste and toothbrushes" },
  { id: "food", theme: "teeth", title: "Food, drinks, smoking and vaping" },
  { id: "dentist", theme: "teeth", title: "The dentist" },
  { id: "injuries", theme: "teeth", title: "Sport, injuries and piercings" },
  { id: "help", theme: "help", title: "Teeth" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 13–17 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "teeth", title: "Teeth", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [156, 216];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "NB": {"AAP": [null], "RCN": [[144, 216]]},
  "NW": {"RCN": [[144, 216]], "KH": [[60, 228]]},
  "B1": {"NHS": [[84, 216]], "HSE": [null], "AAP": [null], "RCN": [[0, 216], [144, 216]], "1177": [null], "KH": [[60, 228]]},
  "B2": {"NHS": [[84, 216]], "HSE": [null], "1177": [null], "KH": [[60, 228]]},
  "B3": {"NHS": [[84, 216]], "AAP": [null], "KH": [[60, 228]]},
  "B7": {"NHS": [null], "HSE": [null], "RCN": [[144, 216]], "AEP": [null], "1177": [null]},
  "B14": {"AAP": [null], "RCN": [[144, 216]], "AEP": [null]},
  "T1": {"NHS": [null], "AAP": [null], "RCN": [[144, 216]], "AEP": [null], "1177": [null], "KH": [[60, 228]]},
  "T3": {"NHS": [[84, 216]], "HSE": [null], "RCN": [[144, 216]]},
  "T2": {"HSE": [null], "RCN": [[144, 216]]},
  "T5": {"NHS": [[84, 216]], "HSE": [null], "RCN": [[144, 216]], "KH": [[60, 228]]},
  "T4": {"NHS": [[84, 216]], "HSE": [null], "RCN": [[144, 216]], "1177": [[72, 216]], "KH": [[60, 228]]},
  "T7": {"NHS": [null], "RCN": [[144, 216]], "1177": [null], "KH": [[60, 228]]},
  "T12": {"RCN": [[144, 216]], "AEP": [null]},
  "T8": {"CPS": [null], "RCN": [[144, 216]], "AEP": [null]},
  "T10": {"CPS": [null], "RCN": [[144, 216]]},
  "F1": {"HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[0, 216], [144, 216]], "1177": [null], "KH": [[60, 228]]},
  "F2": {"RCN": [[0, 216]], "1177": [null], "KH": [[60, 228]]},
  "F7": {"HSE": [null], "AAP": [null], "RCN": [[0, 216]], "1177": [null], "KH": [[60, 228]]},
  "SV1": {"AAP": [null], "RCN": [[144, 216]]},
  "V1": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[0, 216], [144, 216]], "KH": [[60, 228]]},
  "V5": {"NHS": [null], "RCN": [[144, 216]]},
  "M1": {"AAP": [null], "KH": [[60, 228]]},
  "I1": {"AAP": [null], "KH": [[60, 228]]},
  "P1": {"AAP": [null]},
  "H3": {"AAP": [null], "RCN": [[0, 216]]},
  "H7": {"RCN": [[0, 216]]},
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
  { ref: "aep-cepillado-dientes", body: "AEP", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 19 Dec 2026; ledger: project file parenting/13-18y/saved-E.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
