// Puberty and growing up, 5–12 years (fifth to 13th birthday): what public health and professional bodies advise
// parents about the changes of puberty, talking with their child about them, periods, hygiene, feelings and body
// image, body safety, and when to see a doctor. Talking about sex, relationships and gender identity is not covered.
// First pass, 18 Dec 2026, by Claude (Opus 5.5, high effort), on the owner's choice of 18 Dec 2026 ("Both, eating
// first"); INDEPENDENT CHECK by a separate session (Opus 5.5, 18-19 Dec 2026; project file
// parenting/5-12y/checks/puberty-5-12y-independent-check.md, F1-F27), applied 19 Dec 2026. Body safety (S1, the
// check's owner-level F16) was added under the owner's delegation of 18 Dec 2026, for the owner to confirm. Every tick was matched by program to the owner's copy; the exact words are in
// the project file parenting/5-12y/puberty-5-12y-first-pass-quotes.md. This file is generated: change
// parenting/5-12y/scripts/build_puberty.py and puberty_ev.py (project files), not this file.
// Pages: 14 saved on 18 Dec 2026 and 7 saved on 10 Dec 2026 for the Milestone Age Finder's puberty page, copied into
// this tool's folder; 1177's development pages for 8–9 and 10–12 years (filed for the friends topic) are reused.
// Age rule for this band (brief, 13 Dec 2026): a page counts if its range covers all of 5–12, starts inside the band
// and runs to the 13th birthday or later, or lies wholly inside it. A page with no age counts as "no age given";
// a sentence on when puberty starts doesn't narrow a page. TOPIC_AGE: the topic is for 8 to 12 years, said in the
// first section's intro. Safeguard for wide bands (owner's decision, 6 Dec 2026): SPANS, NOT_COUNTED and AGE_STATED,
// checked by the test.
// Calls (for ../DECISIONS.md; detail in the quotes file): Raising Children Network's labels (9–15, 6–18 years); the
// AAP's pages read from its Grade School 5–12 filing; Singapore's puberty article read as 9 to 12 from HealthHub's
// own listing; the NJi's Puber page as 12 to 18 (lead's call 9). H2 shows the NHS's later age (15) in its note (one
// body against: lead's call 3). The CPS's puberty handouts are no longer online. Raising Children Network's
// sub-headings on its physical-changes page ("10-11 years" and so on) say when a change happens, not who the page is
// for. The HSE's early-or-delayed page is adapted from the NHS's; its counted lines are its own, so it counts. Where
// UNICEF copies the NHS's sentences (X9, X10), they count once (SAME_AS_OTHER). Safety-related: P11 (tampon times),
// S1 (body safety). Limits: KidsHealth NZ's and Health NZ's puberty pages and the HSE's "Making the 'Big Talk' many
// small talks - age 8 to 12" PDF were not saved.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "RCN" | "NL" | "AEP" | "1177"
  | "HPB" | "UNICEF";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-starting-periods", "nhs-early-delayed-puberty"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-talking-growing-up", "hse-early-delayed-puberty"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-concerns-girls-puberty", "aap-concerns-boys-puberty", "aap-physical-development-boys", "aap-physical-development-girls", "aap-physical-changes-puberty"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-puberty-helping", "rcn-periods", "rcn-hygiene-pre-teens", "rcn-physical-changes-puberty", "rcn-puberty-early-late"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-puberteit"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-pubertad-chicas", "aep-pubertad-chicos"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-pubertet-kroppen", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-puberty-self-esteem"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-talking-periods"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["AEP", "NL", "1177"];

export type Section = "expect" | "talk" | "periods" | "hygiene" | "feelings" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/5-12y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "X1", "section": "expect", "text": "Puberty can start at any time from about 8 to 14 years.", "says": {"NHS": ["nhs-early-delayed-puberty"], "HSE": ["hse-early-delayed-puberty"], "AAP": ["aap-physical-changes-puberty"], "RCN": ["rcn-physical-changes-puberty"], "AEP": ["aep-pubertad-chicas"], "1177": ["se-1177-pubertet-kroppen"]}, "range": {"NHS": "no age given", "HSE": "no age given", "RCN": "Suitable for 9-15 years", "AEP": "no age given", "1177": "no age given"}, "detail": {"HSE": "Between 8 and 13 for girls and 9 and 14 for boys.", "AAP": "Breast budding from 8 to 13 in girls; in boys, the first sign from 9 to 14.", "RCN": "8 to 13 in girls and 9 to 14 in boys.", "AEP": "Changes can start from 8 in girls and from 9 or 10 in boys."}},
  {"id": "X2", "section": "expect", "text": "Girls usually start puberty earlier than boys.", "says": {"HSE": ["hse-talking-growing-up"], "AAP": ["aap-physical-changes-puberty"], "RCN": ["rcn-physical-changes-puberty"], "NL": ["nji-puberteit"], "AEP": ["aep-pubertad-chicas"], "1177": ["se-1177-pubertet-kroppen", "se-1177-utveckling-10-12-ar"]}, "range": {"RCN": "Suitable for 9-15 years", "NL": "12 to 18 years (\"Puber\", its own label)", "AEP": "no age given", "1177": "no age given"}, "detail": {"HSE": "Girls usually 9 to 11, boys around 12.", "AAP": "Boys about one year later.", "RCN": "Girls around 10 to 11, boys around 11 to 12.", "AEP": "From 8 in girls, from 9 or 10 in boys."}},
  {"id": "X3", "section": "expect", "text": "In girls, breasts starting to grow is usually the first sign of puberty.", "says": {"AAP": ["aap-physical-development-girls"], "RCN": ["rcn-physical-changes-puberty"], "AEP": ["aep-pubertad-chicas"], "1177": ["se-1177-pubertet-kroppen"]}, "range": {"RCN": "Suitable for 9-15 years", "AEP": "no age given", "1177": "no age given"}},
  {"id": "X4", "section": "expect", "text": "It's normal for one breast to start growing before the other.", "says": {"AAP": ["aap-physical-development-girls"], "RCN": ["rcn-physical-changes-puberty"], "AEP": ["aep-pubertad-chicas"], "1177": ["se-1177-pubertet-kroppen"]}, "range": {"RCN": "Suitable for 9-15 years", "AEP": "no age given", "1177": "no age given"}},
  {"id": "X4b", "section": "expect", "text": "Growing breasts are often a bit tender or sore. This is normal.", "says": {"AAP": ["aap-physical-development-girls"], "RCN": ["rcn-physical-changes-puberty"], "1177": ["se-1177-pubertet-kroppen"]}, "range": {"RCN": "Suitable for 9-15 years", "1177": "no age given"}},
  {"id": "X5", "section": "expect", "text": "In boys, the testicles getting bigger is usually the first sign of puberty.", "says": {"AAP": ["aap-physical-development-boys"], "AEP": ["aep-pubertad-chicos"], "HPB": ["hpb-puberty-self-esteem"]}, "range": {"AEP": "no age given", "HPB": "9 - 12 years old (HealthHub's sexuality education page lists it there)"}},
  {"id": "X6", "section": "expect", "text": "Many boys have some swelling under the nipples in puberty. It's normal and usually goes away.", "says": {"AAP": ["aap-concerns-boys-puberty"], "RCN": ["rcn-physical-changes-puberty"], "AEP": ["aep-pubertad-chicos"], "1177": ["se-1177-pubertet-kroppen"]}, "range": {"RCN": "Suitable for 9-15 years", "AEP": "no age given", "1177": "no age given"}, "detail": {"AEP": "Says it is normal; not whether it goes away."}},
  {"id": "X7", "section": "expect", "text": "It's normal for one testicle to hang lower than the other.", "says": {"AAP": ["aap-physical-development-boys", "aap-concerns-boys-puberty"], "AEP": ["aep-pubertad-chicos"]}, "range": {"AEP": "no age given"}},
  {"id": "X8", "section": "expect", "text": "In the months before the first period, some discharge from the vagina is normal.", "says": {"AAP": ["aap-physical-development-girls"], "RCN": ["rcn-periods"], "AEP": ["aep-pubertad-chicas"], "1177": ["se-1177-pubertet-kroppen"], "HPB": ["hpb-puberty-self-esteem"]}, "range": {"RCN": "Suitable for 9-15 years", "AEP": "no age given", "1177": "no age given", "HPB": "9 - 12 years old (HealthHub's sexuality education page lists it there)"}},
  {"id": "X9", "section": "expect", "text": "The first period usually comes about 2 years after breasts start to grow.", "says": {"NHS": ["nhs-starting-periods"], "AAP": ["aap-physical-development-girls"], "RCN": ["rcn-physical-changes-puberty"], "AEP": ["aep-pubertad-chicas"], "1177": ["se-1177-pubertet-kroppen"]}, "range": {"NHS": "no age given", "RCN": "Suitable for 9-15 years", "AEP": "no age given", "1177": "no age given"}, "detail": {"AAP": "2 to 2½ years on average.", "RCN": "Up to 4 years afterwards.", "AEP": "Between 1½ and 3 years."}},
  {"id": "X11", "section": "expect", "text": "Most girls have their first period at around 12, but it can be earlier or later.", "says": {"NHS": ["nhs-starting-periods"], "AAP": ["aap-physical-development-girls", "aap-physical-changes-puberty"], "UNICEF": ["unicef-talking-periods"]}, "range": {"NHS": "no age given", "UNICEF": "no age given"}, "detail": {"NHS": "As early as 8.", "AAP": "On average just before 13, on one page; around 12 in the United States, on another.", "UNICEF": "As young as 8."}, "note": "Raising Children Network says periods usually start between 11 and 14½, and anywhere from 10 to 16 is normal."},
  {"id": "X10", "section": "expect", "text": "Periods are often irregular at first.", "says": {"NHS": ["nhs-starting-periods"], "AAP": ["aap-concerns-girls-puberty", "aap-physical-development-girls"], "RCN": ["rcn-periods"], "AEP": ["aep-pubertad-chicas"], "1177": ["se-1177-pubertet-kroppen"]}, "range": {"NHS": "no age given", "RCN": "Suitable for 9-15 years", "AEP": "no age given", "1177": "no age given"}, "detail": {"RCN": "For up to 2 years."}},
  {"id": "X12", "section": "expect", "text": "Children may be clumsy for a while as their bodies grow fast (agreed for 9 to 12 years).", "says": {"RCN": ["rcn-physical-changes-puberty"], "1177": ["se-1177-utveckling-10-12-ar", "se-1177-utveckling-8-9-ar"]}, "range": {"RCN": "Suitable for 9-15 years"}},
  {"id": "X13a", "section": "expect", "text": "Skin gets oilier, and spots (acne) are common.", "says": {"AAP": ["aap-physical-development-girls"], "RCN": ["rcn-physical-changes-puberty"], "AEP": ["aep-pubertad-chicas"], "1177": ["se-1177-pubertet-kroppen"], "HPB": ["hpb-puberty-self-esteem"]}, "range": {"RCN": "Suitable for 9-15 years", "AEP": "no age given", "1177": "no age given", "HPB": "9 - 12 years old (HealthHub's sexuality education page lists it there)"}},
  {"id": "X13b", "section": "expect", "text": "Children sweat more, and body odour starts or changes.", "says": {"AAP": ["aap-physical-development-girls"], "RCN": ["rcn-physical-changes-puberty"], "AEP": ["aep-pubertad-chicos"], "1177": ["se-1177-pubertet-kroppen"], "HPB": ["hpb-puberty-self-esteem"]}, "range": {"RCN": "Suitable for 9-15 years", "AEP": "no age given", "1177": "no age given", "HPB": "9 - 12 years old (HealthHub's sexuality education page lists it there)"}},
  {"id": "X13c", "section": "expect", "text": "Hair gets oilier, and may need washing more often.", "says": {"AAP": ["aap-physical-development-girls"], "RCN": ["rcn-physical-changes-puberty"], "AEP": ["aep-pubertad-chicas"], "1177": ["se-1177-pubertet-kroppen"]}, "range": {"RCN": "Suitable for 9-15 years", "AEP": "no age given", "1177": "no age given"}},
  {"id": "X14", "section": "expect", "text": "Boys' voices deepen, and may crack for a while.", "says": {"AAP": ["aap-concerns-boys-puberty", "aap-physical-development-boys"], "RCN": ["rcn-physical-changes-puberty"], "AEP": ["aep-pubertad-chicos"], "1177": ["se-1177-pubertet-kroppen"], "HPB": ["hpb-puberty-self-esteem"]}, "range": {"RCN": "Suitable for 9-15 years", "AEP": "no age given", "1177": "no age given", "HPB": "9 - 12 years old (HealthHub's sexuality education page lists it there)"}},
  {"id": "X15", "section": "expect", "text": "In boys, erections that happen on their own and wet dreams (releasing semen during sleep) are normal.", "says": {"AAP": ["aap-concerns-boys-puberty", "aap-physical-development-boys"], "RCN": ["rcn-physical-changes-puberty"], "AEP": ["aep-pubertad-chicos"], "1177": ["se-1177-pubertet-kroppen"], "HPB": ["hpb-puberty-self-esteem"]}, "range": {"RCN": "Suitable for 9-15 years", "AEP": "no age given", "1177": "no age given", "HPB": "9 - 12 years old (HealthHub's sexuality education page lists it there)"}},
  {"id": "X18", "section": "expect", "text": "Gaining weight is a normal part of puberty.", "says": {"AAP": ["aap-physical-development-girls"], "RCN": ["rcn-physical-changes-puberty"], "AEP": ["aep-pubertad-chicas"], "HPB": ["hpb-puberty-self-esteem"]}, "range": {"RCN": "Suitable for 9-15 years", "AEP": "no age given", "HPB": "9 - 12 years old (HealthHub's sexuality education page lists it there)"}},
  {"id": "X19", "section": "expect", "text": "Children often get hungrier (agreed for 9 to 12 years).", "says": {"RCN": ["rcn-puberty-helping"], "1177": ["se-1177-utveckling-10-12-ar", "se-1177-utveckling-8-9-ar"]}, "range": {"RCN": "Suitable for 9-15 years"}},
  {"id": "X16", "section": "expect", "text": "Mood swings are common.", "says": {"NL": ["nji-puberteit"], "1177": ["se-1177-pubertet-kroppen", "se-1177-utveckling-10-12-ar"], "UNICEF": ["unicef-talking-periods"]}, "range": {"NL": "12 to 18 years (\"Puber\", its own label)", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "X20", "section": "expect", "text": "Some children have mood changes around their periods.", "says": {"NHS": ["nhs-starting-periods"], "RCN": ["rcn-periods"], "UNICEF": ["unicef-talking-periods"]}, "range": {"NHS": "no age given", "RCN": "Suitable for 9-15 years", "UNICEF": "no age given"}},
  {"id": "X17", "section": "expect", "text": "Children often become more aware of how they look, and compare themselves with others (agreed for 9 to 12 years).", "says": {"AAP": ["aap-concerns-boys-puberty"], "RCN": ["rcn-puberty-helping"], "NL": ["nji-puberteit"], "1177": ["se-1177-utveckling-10-12-ar"], "HPB": ["hpb-puberty-self-esteem"]}, "range": {"RCN": "Suitable for 9-15 years", "NL": "12 to 18 years (\"Puber\", its own label)", "1177": "10-12 år", "HPB": "9 - 12 years old (HealthHub's sexuality education page lists it there)"}},
  {"id": "T1", "section": "talk", "text": "Talk with your child about the changes before puberty starts.", "says": {"HSE": ["hse-talking-growing-up"], "AAP": ["aap-physical-development-girls"], "RCN": ["rcn-puberty-helping", "rcn-hygiene-pre-teens"], "HPB": ["hpb-puberty-self-esteem"]}, "range": {"RCN": "Suitable for 9-15 years", "HPB": "9 - 12 years old (HealthHub's sexuality education page lists it there)"}},
  {"id": "T2", "section": "talk", "text": "Have many small talks over time, rather than one big talk.", "says": {"NHS": ["nhs-starting-periods"], "HSE": ["hse-talking-growing-up"], "AAP": ["aap-physical-development-girls"], "UNICEF": ["unicef-talking-periods"]}, "range": {"NHS": "no age given", "UNICEF": "no age given"}},
  {"id": "T3", "section": "talk", "text": "Use everyday moments, like a TV programme or shopping, to start a conversation.", "says": {"NHS": ["nhs-starting-periods"], "HSE": ["hse-talking-growing-up"], "RCN": ["rcn-puberty-helping"], "UNICEF": ["unicef-talking-periods"]}, "range": {"NHS": "no age given", "RCN": "Suitable for 9-15 years", "UNICEF": "no age given"}},
  {"id": "T4", "section": "talk", "text": "Find out what your child already knows first.", "says": {"NHS": ["nhs-starting-periods"], "HSE": ["hse-talking-growing-up"], "RCN": ["rcn-puberty-helping"], "UNICEF": ["unicef-talking-periods"]}, "range": {"NHS": "no age given", "RCN": "Suitable for 9-15 years", "UNICEF": "no age given"}},
  {"id": "T5", "section": "talk", "text": "Give short, simple, honest answers.", "says": {"HSE": ["hse-talking-growing-up"], "AAP": ["aap-physical-development-girls"], "RCN": ["rcn-puberty-helping"], "UNICEF": ["unicef-talking-periods"]}, "range": {"RCN": "Suitable for 9-15 years", "UNICEF": "no age given"}},
  {"id": "T5b", "section": "talk", "text": "Correct anything wrong your child has heard (agreed for 9 to 12 years).", "says": {"RCN": ["rcn-puberty-helping"], "UNICEF": ["unicef-talking-periods"]}, "range": {"RCN": "Suitable for 9-15 years", "UNICEF": "no age given"}},
  {"id": "T6", "section": "talk", "text": "Use clear words and the correct names for body parts.", "says": {"NHS": ["nhs-starting-periods"], "RCN": ["rcn-puberty-helping"], "UNICEF": ["unicef-talking-periods"]}, "range": {"NHS": "no age given", "RCN": "Suitable for 9-15 years", "UNICEF": "no age given"}},
  {"id": "T7", "section": "talk", "text": "Tell your child the changes are a normal, natural part of growing up.", "says": {"NHS": ["nhs-starting-periods"], "AAP": ["aap-physical-changes-puberty", "aap-physical-development-girls"], "1177": ["se-1177-utveckling-8-9-ar"], "HPB": ["hpb-puberty-self-esteem"], "UNICEF": ["unicef-talking-periods"]}, "range": {"NHS": "no age given", "1177": "8-9 år", "HPB": "9 - 12 years old (HealthHub's sexuality education page lists it there)", "UNICEF": "no age given"}},
  {"id": "T8", "section": "talk", "text": "Reassure your child that bodies change at different times, and friends will catch up.", "says": {"HSE": ["hse-talking-growing-up"], "AAP": ["aap-physical-changes-puberty"], "RCN": ["rcn-puberty-helping"], "1177": ["se-1177-utveckling-10-12-ar"]}, "range": {"RCN": "Suitable for 9-15 years", "1177": "10-12 år"}},
  {"id": "T9", "section": "talk", "text": "Talk to boys about periods too.", "says": {"NHS": ["nhs-starting-periods"], "HSE": ["hse-talking-growing-up"], "UNICEF": ["unicef-talking-periods"]}, "range": {"NHS": "no age given", "UNICEF": "no age given"}},
  {"id": "T10", "section": "talk", "text": "If your child doesn't want to talk with you, that's OK: let them know who else they can ask, such as a school nurse, a doctor or another trusted adult.", "says": {"AAP": ["aap-physical-development-girls"], "RCN": ["rcn-puberty-helping", "rcn-periods", "rcn-puberty-early-late"], "1177": ["se-1177-utveckling-10-12-ar", "se-1177-utveckling-8-9-ar"]}},
  {"id": "T13", "section": "talk", "text": "Let your child know they can ask you anything, and take their questions seriously.", "says": {"NHS": ["nhs-starting-periods"], "HSE": ["hse-talking-growing-up"], "AAP": ["aap-physical-development-girls"], "RCN": ["rcn-puberty-early-late"], "1177": ["se-1177-utveckling-8-9-ar"], "UNICEF": ["unicef-talking-periods"]}, "range": {"NHS": "no age given", "1177": "8-9 år", "UNICEF": "no age given"}},
  {"id": "T14", "section": "talk", "text": "Books about puberty can help: you could give your child one, or leave one out at home.", "says": {"AAP": ["aap-physical-development-girls"], "1177": ["se-1177-utveckling-10-12-ar", "se-1177-utveckling-8-9-ar"], "HPB": ["hpb-puberty-self-esteem"]}, "range": {"HPB": "9 - 12 years old (HealthHub's sexuality education page lists it there)"}, "detail": {"HPB": "An illustrated book to explain periods."}},
  {"id": "T12", "section": "talk", "text": "Respect your child's growing need for privacy (agreed for 9 to 12 years).", "says": {"AAP": ["aap-concerns-boys-puberty", "aap-physical-changes-puberty"], "RCN": ["rcn-hygiene-pre-teens", "rcn-periods"]}, "range": {"RCN": "Suitable for 9-15 years"}},
  {"id": "S1", "section": "talk", "text": "Teach your child that their body is their own, and that no one may touch them in a way that is unsafe or that they don't want.", "says": {"HSE": ["hse-talking-growing-up"], "1177": ["se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"]}, "safety": true, "detail": {"1177": "Also teach them to say no when something doesn't feel right."}},
  {"id": "P1", "section": "periods", "text": "Prepare your child for periods before the first one.", "says": {"NHS": ["nhs-starting-periods"], "AAP": ["aap-concerns-girls-puberty"], "RCN": ["rcn-periods"], "HPB": ["hpb-puberty-self-esteem"], "UNICEF": ["unicef-talking-periods"]}, "range": {"NHS": "no age given", "RCN": "Suitable for 9-15 years", "HPB": "9 - 12 years old (HealthHub's sexuality education page lists it there)", "UNICEF": "no age given"}},
  {"id": "P4", "section": "periods", "text": "Before the first period, show your child period products and how to use them.", "says": {"AAP": ["aap-concerns-girls-puberty", "aap-physical-development-girls"], "RCN": ["rcn-periods"], "HPB": ["hpb-puberty-self-esteem"], "UNICEF": ["unicef-talking-periods"]}, "range": {"RCN": "Suitable for 9-15 years", "HPB": "9 - 12 years old (HealthHub's sexuality education page lists it there)", "UNICEF": "no age given"}},
  {"id": "P5", "section": "periods", "text": "Suggest your child carries period products, for example in their school bag.", "says": {"NHS": ["nhs-starting-periods"], "AAP": ["aap-physical-development-girls"], "RCN": ["rcn-periods"], "UNICEF": ["unicef-talking-periods"]}, "range": {"NHS": "no age given", "RCN": "Suitable for 9-15 years", "UNICEF": "no age given"}},
  {"id": "P7", "section": "periods", "text": "Talk about what to do if a period starts away from home, such as at school.", "says": {"NHS": ["nhs-starting-periods"], "AAP": ["aap-concerns-girls-puberty"], "RCN": ["rcn-periods"]}, "range": {"NHS": "no age given", "RCN": "Suitable for 9-15 years"}},
  {"id": "P6", "section": "periods", "text": "Let your child choose the period products that suit them.", "says": {"NHS": ["nhs-starting-periods"], "RCN": ["rcn-periods"], "AEP": ["aep-pubertad-chicas"], "UNICEF": ["unicef-talking-periods"]}, "range": {"NHS": "no age given", "RCN": "Suitable for 9-15 years", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "P6p", "section": "periods", "text": "Pads may be easiest for the first periods, as tampons and cups take some getting used to (agreed for 9 to 12 years).", "says": {"NHS": ["nhs-starting-periods"], "RCN": ["rcn-periods"]}, "range": {"NHS": "no age given", "RCN": "Suitable for 9-15 years"}},
  {"id": "P11", "section": "periods", "text": "Change tampons and pads regularly, every few hours.", "says": {"AAP": ["aap-concerns-girls-puberty"], "RCN": ["rcn-periods"], "AEP": ["aep-pubertad-chicas"], "UNICEF": ["unicef-talking-periods"]}, "safety": true, "range": {"RCN": "Suitable for 9-15 years", "AEP": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "Several times a day; tampons not worn overnight.", "RCN": "Every 4 to 8 hours; tampons must be changed after 8 hours.", "AEP": "A tampon no more than 3 hours: left in a long time it can cause serious infections.", "UNICEF": "Tampons every 4 to 8 hours."}, "note": "Bodies give different longest times for a tampon: 3 hours (the Spanish Paediatric Association, which says leaving one in a long time can cause serious infections) or 8 hours (Raising Children Network; UNICEF says every 4 to 8 hours). The American Academy of Pediatrics says tampons shouldn't be worn overnight."},
  {"id": "P8", "section": "periods", "text": "Your child can keep doing their usual activities during a period.", "says": {"AAP": ["aap-concerns-girls-puberty"], "UNICEF": ["unicef-talking-periods"]}, "range": {"UNICEF": "no age given"}},
  {"id": "P9a", "section": "periods", "text": "Exercise, such as a walk, can help with period pain.", "says": {"AAP": ["aap-concerns-girls-puberty"], "RCN": ["rcn-periods"], "HPB": ["hpb-puberty-self-esteem"], "UNICEF": ["unicef-talking-periods"]}, "range": {"RCN": "Suitable for 9-15 years", "HPB": "9 - 12 years old (HealthHub's sexuality education page lists it there)", "UNICEF": "no age given"}},
  {"id": "P9b", "section": "periods", "text": "Pain medicine can help with period pain.", "says": {"AAP": ["aap-physical-development-girls"], "RCN": ["rcn-periods"], "AEP": ["aep-pubertad-chicas"], "UNICEF": ["unicef-talking-periods"]}, "range": {"RCN": "Suitable for 9-15 years", "AEP": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "Ibuprofen or naproxen, as needed.", "UNICEF": "Gentle pain medicine prescribed by a doctor."}},
  {"id": "P10", "section": "periods", "text": "Help your child keep track of their periods, with an app or a calendar (agreed for 9 to 12 years).", "says": {"RCN": ["rcn-periods"], "UNICEF": ["unicef-talking-periods"]}, "range": {"RCN": "Suitable for 9-15 years", "UNICEF": "no age given"}},
  {"id": "G1", "section": "hygiene", "text": "Puberty is when many children start using deodorant.", "says": {"AAP": ["aap-physical-development-girls"], "RCN": ["rcn-hygiene-pre-teens"], "1177": ["se-1177-pubertet-kroppen"]}, "range": {"RCN": "Suitable for 9-15 years", "1177": "no age given"}, "detail": {"RCN": "A good time to start."}},
  {"id": "G7", "section": "hygiene", "text": "Talk with your child about keeping clean as their body changes (agreed for 9 to 12 years).", "says": {"HSE": ["hse-talking-growing-up"], "RCN": ["rcn-hygiene-pre-teens"], "HPB": ["hpb-puberty-self-esteem"]}, "range": {"RCN": "Suitable for 9-15 years", "HPB": "9 - 12 years old (HealthHub's sexuality education page lists it there)"}},
  {"id": "G2", "section": "hygiene", "text": "Teach your child how to keep their genitals clean.", "says": {"HSE": ["hse-talking-growing-up"], "RCN": ["rcn-hygiene-pre-teens"], "AEP": ["aep-pubertad-chicos"], "UNICEF": ["unicef-talking-periods"]}, "range": {"RCN": "Suitable for 9-15 years", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "G6", "section": "hygiene", "text": "If your child wants a bra, or something like it, as their breasts grow, help them get one.", "says": {"AAP": ["aap-concerns-girls-puberty"], "RCN": ["rcn-physical-changes-puberty"], "AEP": ["aep-pubertad-chicas"]}, "range": {"RCN": "Suitable for 9-15 years", "AEP": "no age given"}, "detail": {"RCN": "A soft crop top or sports bra can be a good first choice."}},
  {"id": "G4", "section": "hygiene", "text": "If your child wants to shave, show them how to do it safely (agreed for 9 to 12 years).", "says": {"AAP": ["aap-physical-development-girls"], "RCN": ["rcn-hygiene-pre-teens"]}, "range": {"RCN": "Suitable for 9-15 years"}},
  {"id": "G8", "section": "hygiene", "text": "After a wet dream, your child can change and wash their own sheets, if that feels better (agreed for 9 to 12 years).", "says": {"RCN": ["rcn-puberty-helping"], "HPB": ["hpb-puberty-self-esteem"]}, "range": {"RCN": "Suitable for 9-15 years", "HPB": "9 - 12 years old (HealthHub's sexuality education page lists it there)"}},
  {"id": "F5", "section": "feelings", "text": "Talk with your child about their worries about their body, and reassure them.", "says": {"AAP": ["aap-physical-development-girls"], "RCN": ["rcn-puberty-early-late"], "NL": ["nji-puberteit"]}, "range": {"NL": "12 to 18 years (\"Puber\", its own label)"}},
  {"id": "F7", "section": "feelings", "text": "Many boys worry about the size of their penis: reassure them.", "says": {"AAP": ["aap-physical-development-boys"], "AEP": ["aep-pubertad-chicos"], "HPB": ["hpb-puberty-self-esteem"]}, "range": {"AEP": "no age given", "HPB": "9 - 12 years old (HealthHub's sexuality education page lists it there)"}, "detail": {"AAP": "It almost never turns out to be too small.", "AEP": "Penis size very rarely causes problems.", "HPB": "Size has nothing to do with being a man or with sexual function."}},
  {"id": "F8", "section": "feelings", "text": "Be careful how you talk about bodies, your own included, and don't compare your child's body with others' (agreed for 10 to 12 years).", "says": {"RCN": ["rcn-puberty-helping"], "1177": ["se-1177-utveckling-10-12-ar"]}, "range": {"RCN": "Suitable for 9-15 years", "1177": "10-12 år"}},
  {"id": "F6", "section": "feelings", "text": "Children who start puberty earlier or later than their friends may find it hard, and need extra support.", "says": {"AAP": ["aap-concerns-girls-puberty"], "RCN": ["rcn-puberty-early-late", "rcn-puberty-helping"], "1177": ["se-1177-utveckling-10-12-ar", "se-1177-utveckling-8-9-ar"]}},
  {"id": "F2", "section": "feelings", "text": "Encourage healthy eating and regular exercise.", "says": {"RCN": ["rcn-puberty-helping"], "AEP": ["aep-pubertad-chicas"], "UNICEF": ["unicef-talking-periods"]}, "range": {"RCN": "Suitable for 9-15 years", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "F4", "section": "feelings", "text": "Watch for signs that your child feels bad about their body: it can lead to eating problems (agreed for 9 to 12 years).", "says": {"AAP": ["aap-concerns-boys-puberty"], "RCN": ["rcn-puberty-helping"], "1177": ["se-1177-utveckling-10-12-ar"]}, "range": {"RCN": "Suitable for 9-15 years", "1177": "10-12 år"}},
  {"id": "H0", "section": "help", "text": "Puberty starting a little earlier or later than in other children is usually nothing to worry about.", "says": {"NHS": ["nhs-early-delayed-puberty"], "HSE": ["hse-early-delayed-puberty"], "1177": ["se-1177-utveckling-10-12-ar"]}, "range": {"NHS": "no age given", "HSE": "no age given", "1177": "10-12 år"}},
  {"id": "H1", "section": "help", "text": "See a doctor if signs of puberty start before 8 in girls or 9 in boys.", "says": {"NHS": ["nhs-early-delayed-puberty"], "HSE": ["hse-early-delayed-puberty"], "AAP": ["aap-physical-changes-puberty", "aap-physical-development-girls"], "RCN": ["rcn-puberty-early-late"]}, "range": {"NHS": "no age given", "HSE": "no age given"}, "detail": {"NHS": "Before 8.", "HSE": "Before 8, in its advice box; it calls puberty early before 8 in girls and 9 in boys."}, "note": "The American Academy of Pediatrics says a growth spurt between 6 and 8 may come with a small amount of pubic or armpit hair, mild acne or body odour, and that in about 15% of girls pubic hair is the first sign of puberty."},
  {"id": "H2", "section": "help", "text": "See a doctor if there are no signs of puberty by 13 in girls or 14 in boys.", "says": {"HSE": ["hse-early-delayed-puberty"], "AAP": ["aap-physical-changes-puberty"], "RCN": ["rcn-puberty-early-late"], "1177": ["se-1177-pubertet-kroppen"]}, "range": {"HSE": "no age given", "1177": "no age given"}, "note": "The NHS's puberty page says puberty that hasn't started by 15 could be delayed; its periods page says a girl with no signs of puberty by 13 should see a GP. The advice box of Ireland's Health Service Executive says to see a GP if puberty hasn't started by 14."},
  {"id": "H4", "section": "help", "text": "See a doctor if period pain is severe or stops your child doing everyday things.", "says": {"AAP": ["aap-physical-development-girls"], "RCN": ["rcn-periods"], "AEP": ["aep-pubertad-chicas"], "UNICEF": ["unicef-talking-periods"]}, "range": {"RCN": "Suitable for 9-15 years", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "H5", "section": "help", "text": "See a doctor if periods are very heavy, or there is bleeding between periods.", "says": {"AEP": ["aep-pubertad-chicas"], "UNICEF": ["unicef-talking-periods"]}, "range": {"AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "H6", "section": "help", "text": "Talk to a doctor if you or your child are worried about how their body is changing.", "says": {"HSE": ["hse-talking-growing-up"], "AAP": ["aap-physical-development-girls"], "RCN": ["rcn-puberty-helping"], "AEP": ["aep-pubertad-chicos", "aep-pubertad-chicas"], "1177": ["se-1177-pubertet-kroppen"]}, "range": {"RCN": "Suitable for 9-15 years", "AEP": "no age given", "1177": "no age given"}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "expect", theme: "normal", title: "Changes in puberty", intro: "What bodies describe for children of 8 to 12 years. Puberty often starts in these years, at different times for different children. Ages are given where bodies agree for only part of that time." },
  { id: "talk", theme: "puberty", title: "Talking about puberty" },
  { id: "periods", theme: "puberty", title: "Getting ready for periods" },
  { id: "hygiene", theme: "puberty", title: "Hygiene and a changing body" },
  { id: "feelings", theme: "puberty", title: "Feelings and body image" },
  { id: "help", theme: "help", title: "Puberty" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 5–12 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "puberty", title: "Puberty and growing up", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [60, 156];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = {"from": 96, "to": 156, "words": "8 to 12 years"};
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "X1": {"NHS": [null], "HSE": [null], "AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null], "1177": [null]},
  "X2": {"HSE": [[96, 156]], "AAP": [[60, 156]], "RCN": [[108, 192]], "NL": [[144, 228]], "AEP": [null], "1177": [[120, 156], null]},
  "X3": {"AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null], "1177": [null]},
  "X4": {"AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null], "1177": [null]},
  "X4b": {"AAP": [[60, 156]], "RCN": [[108, 192]], "1177": [null]},
  "X5": {"AAP": [[60, 156]], "AEP": [null], "HPB": [[108, 156]]},
  "X6": {"AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null], "1177": [null]},
  "X7": {"AAP": [[60, 156]], "AEP": [null]},
  "X8": {"AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null], "1177": [null], "HPB": [[108, 156]]},
  "X9": {"NHS": [null], "AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null], "1177": [null]},
  "X11": {"NHS": [null], "AAP": [[60, 156]], "UNICEF": [null]},
  "X10": {"NHS": [null], "AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null], "1177": [null]},
  "X12": {"RCN": [[108, 192]], "1177": [[96, 120], [120, 156]]},
  "X13a": {"AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null], "1177": [null], "HPB": [[108, 156]]},
  "X13b": {"AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null], "1177": [null], "HPB": [[108, 156]]},
  "X13c": {"AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null], "1177": [null]},
  "X14": {"AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null], "1177": [null], "HPB": [[108, 156]]},
  "X15": {"AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null], "1177": [null], "HPB": [[108, 156]]},
  "X18": {"AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null], "HPB": [[108, 156]]},
  "X19": {"RCN": [[108, 192]], "1177": [[96, 120], [120, 156]]},
  "X16": {"NL": [[144, 228]], "1177": [[120, 156], null], "UNICEF": [null]},
  "X20": {"NHS": [null], "RCN": [[108, 192]], "UNICEF": [null]},
  "X17": {"AAP": [[60, 156]], "RCN": [[108, 192]], "NL": [[144, 228]], "1177": [[120, 156]], "HPB": [[108, 156]]},
  "T1": {"HSE": [[96, 156]], "AAP": [[60, 156]], "RCN": [[108, 192]], "HPB": [[108, 156]]},
  "T2": {"NHS": [null], "HSE": [[60, 156], [60, 228]], "AAP": [[60, 156]], "UNICEF": [null]},
  "T3": {"NHS": [null], "HSE": [[60, 156]], "RCN": [[108, 192]], "UNICEF": [null]},
  "T4": {"NHS": [null], "HSE": [[60, 156]], "RCN": [[108, 192]], "UNICEF": [null]},
  "T5": {"HSE": [[60, 156]], "AAP": [[60, 156]], "RCN": [[108, 192]], "UNICEF": [null]},
  "T5b": {"RCN": [[108, 192]], "UNICEF": [null]},
  "T6": {"NHS": [null], "RCN": [[108, 192]], "UNICEF": [null]},
  "T7": {"NHS": [null], "AAP": [[60, 156]], "1177": [[96, 120]], "HPB": [[108, 156]], "UNICEF": [null]},
  "T8": {"HSE": [[96, 156]], "AAP": [[60, 156]], "RCN": [[108, 192]], "1177": [[120, 156]]},
  "T9": {"NHS": [null], "HSE": [[96, 156]], "UNICEF": [null]},
  "T10": {"AAP": [[60, 156]], "RCN": [[72, 228], [108, 192]], "1177": [[96, 120], [120, 156]]},
  "T13": {"NHS": [null], "HSE": [[60, 156]], "AAP": [[60, 156]], "RCN": [[72, 228]], "1177": [[96, 120]], "UNICEF": [null]},
  "T14": {"AAP": [[60, 156]], "1177": [[96, 120], [120, 156]], "HPB": [[108, 156]]},
  "T12": {"AAP": [[60, 156]], "RCN": [[108, 192]]},
  "S1": {"HSE": [[60, 156], [96, 156]], "1177": [[96, 120], [120, 156]]},
  "P1": {"NHS": [null], "AAP": [[60, 156]], "RCN": [[108, 192]], "HPB": [[108, 156]], "UNICEF": [null]},
  "P4": {"AAP": [[60, 156]], "RCN": [[108, 192]], "HPB": [[108, 156]], "UNICEF": [null]},
  "P5": {"NHS": [null], "AAP": [[60, 156]], "RCN": [[108, 192]], "UNICEF": [null]},
  "P7": {"NHS": [null], "AAP": [[60, 156]], "RCN": [[108, 192]]},
  "P6": {"NHS": [null], "RCN": [[108, 192]], "AEP": [null], "UNICEF": [null]},
  "P6p": {"NHS": [null], "RCN": [[108, 192]]},
  "P11": {"AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null], "UNICEF": [null]},
  "P8": {"AAP": [[60, 156]], "UNICEF": [null]},
  "P9a": {"AAP": [[60, 156]], "RCN": [[108, 192]], "HPB": [[108, 156]], "UNICEF": [null]},
  "P9b": {"AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null], "UNICEF": [null]},
  "P10": {"RCN": [[108, 192]], "UNICEF": [null]},
  "G1": {"AAP": [[60, 156]], "RCN": [[108, 192]], "1177": [null]},
  "G7": {"HSE": [[96, 156]], "RCN": [[108, 192]], "HPB": [[108, 156]]},
  "G2": {"HSE": [[96, 156]], "RCN": [[108, 192]], "AEP": [null], "UNICEF": [null]},
  "G6": {"AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null]},
  "G4": {"AAP": [[60, 156]], "RCN": [[108, 192]]},
  "G8": {"RCN": [[108, 192]], "HPB": [[108, 156]]},
  "F5": {"AAP": [[60, 156]], "RCN": [[72, 228]], "NL": [[144, 228]]},
  "F7": {"AAP": [[60, 156]], "AEP": [null], "HPB": [[108, 156]]},
  "F8": {"RCN": [[108, 192]], "1177": [[120, 156]]},
  "F6": {"AAP": [[60, 156]], "RCN": [[72, 228], [108, 192]], "1177": [[96, 120], [120, 156]]},
  "F2": {"RCN": [[108, 192]], "AEP": [null], "UNICEF": [null]},
  "F4": {"AAP": [[60, 156]], "RCN": [[108, 192]], "1177": [[120, 156]]},
  "H0": {"NHS": [null], "HSE": [null], "1177": [[120, 156]]},
  "H1": {"NHS": [null], "HSE": [null], "AAP": [[60, 156]], "RCN": [[72, 228]]},
  "H2": {"HSE": [null], "AAP": [[60, 156]], "RCN": [[72, 228]], "1177": [null]},
  "H4": {"AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null], "UNICEF": [null]},
  "H5": {"AEP": [null], "UNICEF": [null]},
  "H6": {"HSE": [[96, 156]], "AAP": [[60, 156]], "RCN": [[108, 192]], "AEP": [null], "1177": [null]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [
  {"point": "T13", "body": "NL", "why": "its page is for another age (Puber (12-18 jaar, the NJi's own label for its Puber pages))"},
];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {
  "T13": {"NL": {"spans": [[144, 228]]}},
};
// Points whose agreement holds for only part of 3 to 5 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"X12": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "X19": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "X17": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "T5b": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "T12": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "P6p": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "P10": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "G7": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "G4": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "G8": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "F8": {"from": 120, "to": 156, "words": "(agreed for 10 to 12 years)"}, "F4": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aap-concerns-girls-puberty", body: "AAP", flag: "last Updated 1/8/2015: older than 10 years" },
  { ref: "aap-concerns-boys-puberty", body: "AAP", flag: "last Updated 1/8/2015: older than 10 years" },
  { ref: "aap-physical-development-boys", body: "AAP", flag: "last Updated 5/22/2015: older than 10 years" },
  { ref: "aap-physical-changes-puberty", body: "AAP", flag: "last Updated 12/19/2014: older than 10 years" },
  { ref: "unicef-talking-periods", body: "UNICEF", flag: "no date shown" },
  { ref: "aep-pubertad-chicas", body: "AEP", flag: "no date shown" },
  { ref: "aep-pubertad-chicos", body: "AEP", flag: "no date shown" },
  { ref: "nji-puberteit", body: "NL", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 18 Dec 2026; ledger: project file parenting/5-12y/puberty/saved-puberty.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
