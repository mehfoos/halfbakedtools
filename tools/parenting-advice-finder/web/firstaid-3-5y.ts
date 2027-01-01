// First aid, 3 to 5 years: what public health and professional bodies advise parents.
// First pass, 22 Dec 2026, by Claude (Opus 5.6), on the owner's ask of 22 Dec 2026 ("Pursue Sun Safety First Aid ...
// That seems quite important"). Independent check by a separate session, 23 Dec 2026 (checks/independent-check.md), applied.
// Every tick was matched by program to the text of the owner's copy; the exact words are in the project file
// parenting/sun-firstaid/quotes/firstaid-3-5y.md. This file is generated: change parenting/sun-firstaid/scripts/ (project
// files), not this file. One evidence file serves all seven age bands; each page's own ages decide where it counts.
// Scope: learning first aid, a kit and emergency numbers. What to do in an emergency is links only.
// Age rule: as the band's other topics (../DECISIONS.md). A page with no age counts as "no age given". Safeguard for wide
// bands (owner's decision, 6 Dec 2026): SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "AEP" | "1177"
  | "HNZ" | "HPB" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-child-accident", "nhs-choking", "nhs-resuscitate", "nhs-heatstroke", "nhs-sunscreen"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-first-aid-kit", "hse-prepare-emergency", "hse-choking-children", "hse-cpr", "hse-burns", "hse-poisoning", "hse-my-child-2-5", "hse-heatstroke"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-choking-prevention", "aap-emergency-services", "aap-poison-prevention", "aap-sun-safety"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-water-safety"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-home-safety", "rcn-indoor-safety", "rcn-water-safety", "rcn-choking-first-aid", "rcn-burns-first-aid", "rcn-cpr-children"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-botiquin", "aep-atragantamiento", "aep-quemaduras"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["1177-akuta-rad"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-child-safe-home", "hpb-first-aid-kit", "hpb-home-safety-hazards"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-cpr-children", "kidshealth-burns", "kidshealth-poisoning", "kidshealth-sunburn"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["AEP", "1177"];

export type Section = "ready" | "numbers";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/sun-firstaid/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "F1", "section": "ready", "text": "Learn first aid and CPR, before you need them.", "says": {"NHS": ["nhs-child-accident", "nhs-resuscitate"], "HSE": ["hse-prepare-emergency", "hse-my-child-2-5"], "AAP": ["aap-emergency-services", "aap-choking-prevention"], "CPS": ["cps-water-safety"], "RCN": ["rcn-water-safety", "rcn-home-safety", "rcn-burns-first-aid"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-child-safe-home"], "KH": ["kidshealth-cpr-children"]}, "safety": true, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given", "HPB": "no age given"}, "detail": {"NHS": "A first aid course is highly recommended for every parent or carer.", "CPS": "For parents and pool owners: also learn to swim, and how to rescue someone who is drowning.", "RCN": "Learning CPR as a family could save your child's life.", "HNZ": "All caregivers should know how to give CPR.", "HPB": "First aid.", "KH": "CPR."}},
  {"id": "F1b", "section": "ready", "text": "Keep your first aid and CPR training up to date.", "says": {"NHS": ["nhs-child-accident"], "CPS": ["cps-water-safety"], "RCN": ["rcn-burns-first-aid"]}, "safety": true, "range": {"NHS": "no age given", "CPS": "no age given"}, "detail": {"NHS": "Go over what you already know.", "CPS": "For parents and pool owners.", "RCN": "First aid every 3 years, CPR every year."}},
  {"id": "F1c", "section": "ready", "text": "Anyone who looks after your child should learn first aid too.", "says": {"NHS": ["nhs-resuscitate"], "AAP": ["aap-emergency-services"], "RCN": ["rcn-burns-first-aid"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"NHS": "no age given", "AAP": "no age given"}, "detail": {"AAP": "CPR.", "HNZ": "CPR."}},
  {"id": "F2", "section": "ready", "text": "Keep a first aid kit at home.", "says": {"HSE": ["hse-first-aid-kit", "hse-my-child-2-5"], "RCN": ["rcn-home-safety"], "AEP": ["aep-botiquin"], "HPB": ["hpb-first-aid-kit", "hpb-child-safe-home", "hpb-home-safety-hazards"]}, "safety": true, "range": {"AEP": "no age given", "HPB": "no age given"}, "note": "Advice on medicines in the kit varies: Ireland's Health Service Executive says not to store any there, because a child might take them. The Spanish Paediatric Association's list includes a medicine for fever and pain, and Singapore's Health Promotion Board says you may add medicines for common ailments."},
  {"id": "F2b", "section": "ready", "text": "Keep the kit out of children's reach, and locked if you can.", "says": {"HSE": ["hse-first-aid-kit", "hse-my-child-2-5"], "AEP": ["aep-botiquin"]}, "safety": true, "range": {"AEP": "no age given"}, "detail": {"HSE": "Tell anyone who cares for your children where it is."}},
  {"id": "F2d", "section": "ready", "text": "Keep a small kit in the car, or take one when you travel.", "says": {"HSE": ["hse-first-aid-kit"], "RCN": ["rcn-home-safety"], "AEP": ["aep-botiquin"]}, "range": {"HSE": "no age given", "AEP": "no age given"}, "detail": {"HSE": "Many people keep one in the car.", "RCN": "Keep one in the car.", "AEP": "Take one when you go away."}},
  {"id": "F2c", "section": "ready", "text": "Check the kit now and then: replace what you've used and anything out of date.", "says": {"HSE": ["hse-first-aid-kit"], "AEP": ["aep-botiquin"]}, "range": {"HSE": "no age given", "AEP": "no age given"}, "detail": {"AEP": "Check the expiry dates."}},
  {"id": "F6", "section": "ready", "text": "Print a first aid guide and keep it handy.", "says": {"HSE": ["hse-first-aid-kit"], "RCN": ["rcn-choking-first-aid", "rcn-burns-first-aid"]}, "range": {"HSE": "no age given"}, "detail": {"HSE": "Keep it with your first aid kit.", "RCN": "For example, on the fridge."}},
  {"id": "F3", "section": "numbers", "text": "Keep a list of emergency numbers where everyone at home can find it.", "says": {"HSE": ["hse-prepare-emergency", "hse-first-aid-kit"], "RCN": ["rcn-home-safety", "rcn-indoor-safety"], "HPB": ["hpb-home-safety-hazards"]}, "safety": true, "range": {"HSE": "no age given", "HPB": "no age given"}, "detail": {"HSE": "Include your address and postcode (Eircode), your GP and the nearest emergency department that sees children.", "RCN": "By the phone, on the fridge or saved in your phone."}},
  {"id": "F3p", "section": "numbers", "text": "Have your country's poisons centre number ready too.", "says": {"HSE": ["hse-prepare-emergency", "hse-my-child-2-5", "hse-poisoning"], "RCN": ["rcn-home-safety"], "HNZ": ["healthnz-he7012"]}, "safety": true, "detail": {"HSE": "In Ireland: 01 809 2166, open 8am to 10pm. At other times, call your GP or hospital. In an emergency, always call 112 or 999.", "RCN": "In Australia: 131 126.", "HNZ": "In New Zealand: 0800 764 766."}, "note": "Numbers in other countries: US, 1-800-222-1222 (American Academy of Pediatrics); Canada, 1-844-764-7669 (Canadian Paediatric Society). In the UK, the NHS says to call 999 if a child has swallowed a poison or too much medicine."},
  {"id": "F4", "section": "numbers", "text": "Make sure anyone looking after your child has the emergency numbers.", "says": {"HSE": ["hse-prepare-emergency"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HSE": "no age given"}, "detail": {"HNZ": "For example, your babysitter."}},
  {"id": "F5", "section": "numbers", "text": "Teach your child when and how to call the emergency number.", "says": {"HSE": ["hse-prepare-emergency"]}, "safety": true, "range": {"HSE": "no age given"}, "detail": {"HSE": "In Ireland, 112 or 999. Teach them your home address too."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "ready", theme: "safety", title: "Getting ready for an emergency", intro: "This site doesn't give first aid steps. Links to bodies' own step-by-step pages are under When to get help." },
  { id: "numbers", theme: "help", title: "Emergency numbers" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [
  {"section": "numbers", "kind": "firstaid", "says": {"NHS": ["nhs-child-accident", "nhs-choking", "nhs-resuscitate", "nhs-heatstroke", "nhs-sunscreen"], "HSE": ["hse-choking-children", "hse-cpr", "hse-burns", "hse-poisoning", "hse-heatstroke"], "AAP": ["aap-emergency-services", "aap-poison-prevention", "aap-sun-safety"], "RCN": ["rcn-choking-first-aid", "rcn-cpr-children", "rcn-burns-first-aid"], "AEP": ["aep-atragantamiento", "aep-quemaduras"], "1177": ["1177-akuta-rad"], "KH": ["kidshealth-cpr-children", "kidshealth-burns", "kidshealth-poisoning", "kidshealth-sunburn"]}, "groups": [{"title": "Accidents and when to call for help", "says": {"NHS": ["nhs-child-accident"], "AAP": ["aap-emergency-services"], "1177": ["1177-akuta-rad"]}}, {"title": "Choking", "says": {"NHS": ["nhs-choking"], "HSE": ["hse-choking-children"], "RCN": ["rcn-choking-first-aid"], "AEP": ["aep-atragantamiento"]}}, {"title": "CPR", "says": {"NHS": ["nhs-resuscitate"], "HSE": ["hse-cpr"], "RCN": ["rcn-cpr-children"], "KH": ["kidshealth-cpr-children"]}}, {"title": "Burns and scalds", "says": {"NHS": ["nhs-child-accident"], "HSE": ["hse-burns"], "RCN": ["rcn-burns-first-aid"], "AEP": ["aep-quemaduras"], "KH": ["kidshealth-burns"]}}, {"title": "Poisoning", "says": {"HSE": ["hse-poisoning"], "AAP": ["aap-poison-prevention"], "KH": ["kidshealth-poisoning"]}}, {"title": "Heat exhaustion and heatstroke", "says": {"NHS": ["nhs-heatstroke"], "HSE": ["hse-heatstroke"]}}, {"title": "Sunburn", "says": {"NHS": ["nhs-sunscreen"], "AAP": ["aap-sun-safety"], "KH": ["kidshealth-sunburn"]}}]},
];

/** This topic, for the age page. */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "firstaid", title: "First aid", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [36, 60];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "F1": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "CPS": [null], "RCN": [[0, 96], [0, 216]], "HNZ": [[0, 60]], "HPB": [null], "KH": [[12, 216]]},
  "F1b": {"NHS": [null], "CPS": [null], "RCN": [[0, 216]]},
  "F1c": {"NHS": [null], "AAP": [null], "RCN": [[0, 216]], "HNZ": [[0, 60]]},
  "F2": {"HSE": [[24, 60], null], "RCN": [[0, 96]], "AEP": [null], "HPB": [null]},
  "F2b": {"HSE": [[24, 60], null], "AEP": [null]},
  "F2d": {"HSE": [null], "RCN": [[0, 96]], "AEP": [null]},
  "F2c": {"HSE": [null], "AEP": [null]},
  "F6": {"HSE": [null], "RCN": [[0, 216]]},
  "F3": {"HSE": [null], "RCN": [[0, 96]], "HPB": [null]},
  "F3p": {"HSE": [[24, 60], null], "RCN": [[0, 96]], "HNZ": [[0, 60]]},
  "F4": {"HSE": [null], "HNZ": [[0, 60]]},
  "F5": {"HSE": [null]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [

];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {

};
// Points whose agreement holds for only part of the band: the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aep-botiquin", body: "AEP", flag: "no date shown" },
  { ref: "aep-atragantamiento", body: "AEP", flag: "no date shown" },
  { ref: "aep-quemaduras", body: "AEP", flag: "no date shown" },
  { ref: "1177-akuta-rad", body: "1177", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 22 Dec 2026; ledger: project file parenting/sun-firstaid/saved.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
