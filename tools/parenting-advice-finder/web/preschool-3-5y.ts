// Starting preschool or school, 3–5 years (third to fifth birthday): what public health and professional bodies advise
// parents about getting ready, saying goodbye and settling in.
// 10 Dec 2026: FIRST PASS by Claude (Opus 5.5, high effort) under the owner's delegation of parenting review calls
// (5 Dec 2026). Not checked independently yet. Not on any page yet. Every tick was matched by program to the owner's
// copy; the exact words are in the project file parenting/3-5y/preschool-3-5y-first-pass-quotes.md. This file is
// generated: change parenting/3-5y/scripts/build_preschool.py and preschool_ev.py (project files), not this file.
// Bodies: the American Academy of Pediatrics, the Canadian Paediatric Society, Raising Children Network and the
// Netherlands Youth Institute. Thin topic: few bodies have pages on it for this age. Raising Children Network's and the
// AAP's separation anxiety pages are reused from 1–3 years (their own ages reach past the third birthday); the AAP's is
// an excerpt from a single-author book, counted with a note (owner's decision, 6 Dec 2026).
// Age rule and safeguard: as in sleep-3-5y.ts. The Netherlands Youth Institute's page is for 4 to 6 years ("Kleuter"),
// so points where it is the second body are stated for 4-year-olds.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "AAP" | "CPS" | "RCN" | "NL";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-separation-anxiety", "aap-ready-for-kindergarten"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-child-care"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-separation-anxiety", "rcn-starting-preschool", "rcn-settling-in-preschool"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-kleuter-start-school"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL"];

export type Section = "expect" | "before" | "goodbye" | "settle" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/3-5y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N1", "section": "expect", "text": "Children often feel both excited and worried about starting preschool or school. This is normal (agreed for 4-year-olds).", "says": {"RCN": ["rcn-starting-preschool"], "NL": ["nji-kleuter-start-school"]}, "range": {"NL": "4 to 6 years"}},
  {"id": "N2", "section": "expect", "text": "Getting upset when you leave is common and a normal part of development.", "says": {"AAP": ["aap-separation-anxiety"], "RCN": ["rcn-separation-anxiety", "rcn-starting-preschool"]}, "range": {"AAP": "no age given"}},
  {"id": "N3", "section": "expect", "text": "In the early weeks, your child may be more tired or emotional than usual (agreed for 4-year-olds).", "says": {"RCN": ["rcn-starting-preschool"], "NL": ["nji-kleuter-start-school"]}, "range": {"NL": "4 to 6 years"}, "detail": {"NL": "Make sure your child gets enough rest when they have just started."}},
  {"id": "N5", "section": "expect", "text": "A child who starts well may later find it harder for a while (agreed for 4-year-olds).", "says": {"RCN": ["rcn-starting-preschool"], "NL": ["nji-kleuter-start-school"]}, "range": {"NL": "4 to 6 years"}},
  {"id": "B2", "section": "before", "text": "Help your child get to know the new place before they start, for example with visits or a gradual start.", "says": {"AAP": ["aap-separation-anxiety"], "CPS": ["cps-child-care"], "RCN": ["rcn-separation-anxiety", "rcn-starting-preschool"]}, "range": {"AAP": "no age given", "CPS": "no age given"}, "note": "The AAP's separation page is an excerpt from a book by one paediatrician (W. S. Swanson, 2014), counted as AAP advice under the owner's decision of 6 Dec 2026."},
  {"id": "B3", "section": "before", "text": "Practise being apart for short times.", "says": {"AAP": ["aap-separation-anxiety"], "RCN": ["rcn-separation-anxiety"]}, "range": {"AAP": "no age given"}, "detail": {"RCN": "Build up the time apart as your child gets used to it."}, "note": "The AAP's separation page is an excerpt from a book by one paediatrician (W. S. Swanson, 2014), counted as AAP advice under the owner's decision of 6 Dec 2026."},
  {"id": "B4", "section": "before", "text": "Practise things your child will need to do on their own there, such as using the toilet and doing up their clothes (agreed for 4-year-olds).", "says": {"RCN": ["rcn-settling-in-preschool"], "NL": ["nji-kleuter-start-school"]}, "range": {"NL": "4 to 6 years"}},
  {"id": "G1", "section": "goodbye", "text": "Say goodbye when you leave, and keep it short.", "says": {"AAP": ["aap-separation-anxiety"], "RCN": ["rcn-separation-anxiety", "rcn-starting-preschool"]}, "range": {"AAP": "no age given"}, "note": "The AAP's separation page is an excerpt from a book by one paediatrician (W. S. Swanson, 2014), counted as AAP advice under the owner's decision of 6 Dec 2026."},
  {"id": "G2", "section": "goodbye", "text": "Have a regular routine for preschool mornings and drop-off.", "says": {"AAP": ["aap-separation-anxiety"], "RCN": ["rcn-starting-preschool"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "The same drop-off, with the same goodbye ritual, at the same time each day."}, "note": "The AAP's separation page is an excerpt from a book by one paediatrician (W. S. Swanson, 2014), counted as AAP advice under the owner's decision of 6 Dec 2026."},
  {"id": "G3", "section": "goodbye", "text": "Let your child take something comforting from home, such as a favourite toy or blanket.", "says": {"AAP": ["aap-separation-anxiety"], "RCN": ["rcn-separation-anxiety", "rcn-starting-preschool"]}, "range": {"AAP": "no age given"}, "detail": {"RCN": "Ask the teacher first whether the preschool allows it."}, "note": "The AAP's separation page is an excerpt from a book by one paediatrician (W. S. Swanson, 2014), counted as AAP advice under the owner's decision of 6 Dec 2026."},
  {"id": "G4", "section": "goodbye", "text": "Tell your child when you will be back, in a way they understand.", "says": {"AAP": ["aap-separation-anxiety"], "RCN": ["rcn-separation-anxiety", "rcn-starting-preschool"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "For example, \"after nap time and before afternoon snack\" rather than a clock time."}, "note": "The AAP's separation page is an excerpt from a book by one paediatrician (W. S. Swanson, 2014), counted as AAP advice under the owner's decision of 6 Dec 2026."},
  {"id": "G5", "section": "goodbye", "text": "Come back when you said you would.", "says": {"AAP": ["aap-separation-anxiety"], "RCN": ["rcn-starting-preschool"]}, "note": "The AAP's separation page is an excerpt from a book by one paediatrician (W. S. Swanson, 2014), counted as AAP advice under the owner's decision of 6 Dec 2026."},
  {"id": "G6", "section": "goodbye", "text": "Don't avoid or cancel separations because your child gets upset about them.", "says": {"AAP": ["aap-separation-anxiety"], "RCN": ["rcn-separation-anxiety"]}, "note": "The AAP's separation page is an excerpt from a book by one paediatrician (W. S. Swanson, 2014), counted as AAP advice under the owner's decision of 6 Dec 2026."},
  {"id": "S1", "section": "settle", "text": "Talk with your child regularly about their day.", "says": {"AAP": ["aap-ready-for-kindergarten"], "CPS": ["cps-child-care"], "NL": ["nji-kleuter-start-school"]}, "range": {"CPS": "no age given", "NL": "4 to 6 years"}, "detail": {"NL": "Children who have just started school often say little about their day. That is normal and doesn't mean they don't like it."}},
  {"id": "S2", "section": "settle", "text": "Be positive about preschool or school, and react with interest to what your child does there (agreed for 4-year-olds).", "says": {"RCN": ["rcn-starting-preschool"], "NL": ["nji-kleuter-start-school"]}, "range": {"NL": "4 to 6 years"}},
  {"id": "T1", "section": "settle", "text": "Share information about your child with their teacher, so the teacher knows how best to help them.", "says": {"AAP": ["aap-ready-for-kindergarten"], "RCN": ["rcn-starting-preschool"]}},
  {"id": "H1", "section": "help", "text": "If your child is still finding it hard after a while, talk to their teacher (agreed for 4-year-olds).", "says": {"RCN": ["rcn-starting-preschool"], "NL": ["nji-kleuter-start-school"]}, "range": {"NL": "4 to 6 years"}},
  {"id": "H2", "section": "help", "text": "If you're worried that your child isn't settling or isn't coping with being apart from you, talk to your doctor or child health nurse.", "says": {"AAP": ["aap-separation-anxiety"], "RCN": ["rcn-separation-anxiety", "rcn-starting-preschool"]}, "range": {"AAP": "no age given"}, "note": "The AAP's separation page is an excerpt from a book by one paediatrician (W. S. Swanson, 2014), counted as AAP advice under the owner's decision of 6 Dec 2026."},
];

// "preschool" is a proposed new theme ("Starting preschool or school"): it isn't in themes.ts yet, which the 6–12 months
// work owns until its band is merged. Until then the sections are typed loosely here and cast in TOPIC.
export const PROPOSED_THEME = { id: "preschool", title: "Starting preschool or school", blurb: "Getting ready, saying goodbye and settling in" };
export const SECTIONS: { id: Section; theme: ThemeId | "preschool"; title: string; intro?: string }[] = [
  { id: "expect", theme: "normal", title: "Starting preschool or school", intro: "Bodies' pages are about preschool or child care, except the Netherlands Youth Institute's, which is about starting school at 4. Ages are given where bodies' pages are only about part of the time between the third and fifth birthdays." },
  { id: "before", theme: "preschool", title: "Getting ready" },
  { id: "goodbye", theme: "preschool", title: "Saying goodbye" },
  { id: "settle", theme: "preschool", title: "Settling in" },
  { id: "help", theme: "help", title: "Starting preschool or school" },
];

/** This topic, for the age page (themes.ts, and the 3–5 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "preschool", title: "Starting preschool or school", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: [],
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [36, 60];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N1": {"RCN": [[36, 60]], "NL": [[48, 72]]},
  "N2": {"AAP": [null], "RCN": [[6, 60], [36, 60]]},
  "N3": {"RCN": [[36, 60]], "NL": [[48, 72]]},
  "N5": {"RCN": [[36, 60]], "NL": [[48, 72]]},
  "B2": {"AAP": [null], "CPS": [null], "RCN": [[6, 60], [36, 60]]},
  "B3": {"AAP": [null], "RCN": [[6, 60]]},
  "B4": {"RCN": [[36, 60]], "NL": [[48, 72]]},
  "G1": {"AAP": [null], "RCN": [[6, 60], [36, 60]]},
  "G2": {"AAP": [null], "RCN": [[36, 60]]},
  "G3": {"AAP": [null], "RCN": [[6, 60], [36, 60]]},
  "G4": {"AAP": [null], "RCN": [[6, 60], [36, 60]]},
  "G5": {"AAP": [[36, 60], null], "RCN": [[36, 60]]},
  "G6": {"AAP": [[36, 60]], "RCN": [[6, 60]]},
  "S1": {"AAP": [[36, 60]], "CPS": [null], "NL": [[48, 72]]},
  "S2": {"RCN": [[36, 60]], "NL": [[48, 72]]},
  "T1": {"AAP": [[36, 60]], "RCN": [[36, 60]]},
  "H1": {"RCN": [[36, 60]], "NL": [[48, 72]]},
  "H2": {"AAP": [null], "RCN": [[6, 60], [36, 60]]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [

];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {

};
// Points whose agreement holds for only part of 3 to 5 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"N1": {"from": 48, "to": 60, "words": "agreed for 4-year-olds"}, "N3": {"from": 48, "to": 60, "words": "agreed for 4-year-olds"}, "N5": {"from": 48, "to": 60, "words": "agreed for 4-year-olds"}, "B4": {"from": 48, "to": 60, "words": "agreed for 4-year-olds"}, "S2": {"from": 48, "to": 60, "words": "agreed for 4-year-olds"}, "H1": {"from": 48, "to": 60, "words": "agreed for 4-year-olds"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "nji-kleuter-start-school", body: "NL", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 10 Dec 2026; ledger: project file parenting/3-5y/owner-copies-3-5y.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [
  { id: "rcn-starting-preschool", file: "rcn_starting-preschool.html" },
  { id: "rcn-settling-in-preschool", file: "rcn_settling-in-at-preschool.html" },
  { id: "aap-ready-for-kindergarten", file: "aap_ready-for-kindergarten.html" },
  { id: "cps-child-care", file: "cps_child-care.html" },
  { id: "nji-kleuter-start-school", file: "nji_kleuter-start-basisschool.html" },
];
