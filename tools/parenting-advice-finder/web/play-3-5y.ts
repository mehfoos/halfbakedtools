// Play, talking and screens, 3–5 years (third to fifth birthday): what public health and professional bodies advise.
// 11 Dec 2026: FIRST PASS by Claude (Opus 5.5, high effort) under the owner's delegation of parenting review calls
// (5 Dec 2026); INDEPENDENT CHECK by a separate session (Opus 5.5, 10-11 Dec 2026; project file
// parenting/3-5y/play-3-5y-independent-check.md), applied 11 Dec 2026. Not on any page yet. Every tick was matched by program to the owner's
// copy; the exact words are in the project file parenting/3-5y/play-3-5y-first-pass-quotes.md. This file is
// generated: change parenting/3-5y/scripts/build_play.py and play_ev.py (project files), not this file.
// Bodies: the NHS, Ireland's HSE, the American Academy of Pediatrics, the Canadian Paediatric Society, Raising Children
// Network, the Netherlands Youth Institute, Denmark's Health Authority, the Spanish Paediatric Association, Sweden's
// 1177, Health New Zealand's book, Singapore's Health Promotion Board and the World Health Organization's guideline
// for under-fives, and KidsHealth NZ (counted by its own sentences, owner's decision of 10 Dec 2026 23:41 UTC; its
// "How Children Learn" page repeats no Raising Children Network or Health New Zealand sentence). The 1–3 years evidence is reused for lines whose own age covers 3–5 years under the band's age rule.
// Not counted: the AAP's '5 Play Tips' page (adapted from a toy company's blog).
// Age rule and safeguard: as in sleep-3-5y.ts.
// Calls (for ../DECISIONS.md): screen time is not "Bodies differ": only Spain's AEP (no screens until 6) takes the
// other side, so it is a note on SC2, with two older AAP pages (2 hours). No point is safety-related.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "NL" | "SST"
  | "AEP" | "1177" | "HNZ" | "HPB" | "WHO" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-sentences-2-3", "nhs-toddler-activities", "nhs-talk-3-5"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-communication-2-5y", "hse-development-through-play", "hse-types-of-play", "hse-play-3-5y", "hse-learning-through-play", "hse-stages-of-play", "hse-physical-activity"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-power-of-play", "aap-toy-tips", "aap-avoid-tv-before-2", "aap-share-books-preschooler", "aap-preschool-activity", "aap-cognitive-preschool"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-screen-time-young-children", "cps-risky-play", "cps-physical-activity-preschooler", "cps-self-esteem"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-talking-play-preschoolers", "rcn-reading-preschoolers", "rcn-movement-play-preschoolers", "rcn-screen-time-2-5", "rcn-emotions-play-preschoolers", "rcn-connecting-preschooler"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-goede-schermtijd", "nji-kleuter-spelen", "nji-kleuter-taal", "nji-kleuter-media"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-skaermbrug"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-pantallas-2025"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["1177-leka", "se-1177-utveckling-2-3-ar", "1177-barn-och-skarmar"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-abcs-screen-time", "hpb-screen-use-habits", "hpb-activity-preschooler", "hpb-activity-3y"] },
  { code: "WHO", name: "World Health Organization", country: "International", refs: ["who-pa-sleep-under5-2019"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-how-children-learn"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "SST", "AEP", "1177"];

export type Section = "talk" | "play" | "move" | "screens" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/3-5y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "TK0", "section": "talk", "text": "Children learn to talk at different ages.", "says": {"NHS": ["nhs-talk-3-5"], "RCN": ["rcn-talking-play-preschoolers"], "NL": ["nji-kleuter-taal"]}, "range": {"NL": "4 to 6 years"}, "detail": {"RCN": "Small differences are usually nothing to worry about."}},
  {"id": "TK0s", "section": "talk", "text": "Stumbling over words or repeating sounds when there is a lot to say is common at this age.", "says": {"HSE": ["hse-communication-2-5y"], "RCN": ["rcn-talking-play-preschoolers"], "NL": ["nji-kleuter-taal"]}, "range": {"NL": "4 to 6 years"}},
  {"id": "TK1", "section": "talk", "text": "Chat with your child about everyday things, such as what you each did today.", "says": {"NHS": ["nhs-talk-3-5"], "HSE": ["hse-communication-2-5y", "hse-development-through-play"], "NL": ["nji-kleuter-taal"]}, "range": {"NL": "4 to 6 years"}},
  {"id": "TK2", "section": "talk", "text": "When you talk and play together, follow your child's interests.", "says": {"NHS": ["nhs-talk-3-5"], "HSE": ["hse-communication-2-5y"], "RCN": ["rcn-talking-play-preschoolers", "rcn-reading-preschoolers"], "1177": ["1177-leka"], "HNZ": ["healthnz-he7012"]}},
  {"id": "TK6", "section": "talk", "text": "Comment on what your child is doing or has noticed, to start a conversation.", "says": {"NHS": ["nhs-talk-3-5"], "HSE": ["hse-communication-2-5y"]}},
  {"id": "TK5", "section": "talk", "text": "Give your child time to answer, and listen.", "says": {"HSE": ["hse-communication-2-5y"], "RCN": ["rcn-talking-play-preschoolers"], "NL": ["nji-kleuter-taal"]}, "range": {"NL": "4 to 6 years"}},
  {"id": "TK4", "section": "talk", "text": "When your child says a word or sound wrongly, say it back the right way (agreed for 4-year-olds).", "says": {"HSE": ["hse-communication-2-5y"], "NL": ["nji-kleuter-taal"]}, "range": {"NL": "4 to 6 years"}, "detail": {"NL": "Without saying it was a mistake."}},
  {"id": "TK8", "section": "talk", "text": "Read together and talk about the pictures and the story.", "says": {"NHS": ["nhs-talk-3-5"], "HSE": ["hse-communication-2-5y"], "AAP": ["aap-share-books-preschooler"], "RCN": ["rcn-talking-play-preschoolers", "rcn-reading-preschoolers"], "NL": ["nji-kleuter-taal"], "SST": ["sst-skaermbrug"], "HNZ": ["healthnz-he7012"], "WHO": ["who-pa-sleep-under5-2019"], "KH": ["kidshealth-how-children-learn"]}, "range": {"NL": "4 to 6 years", "KH": "no age given"}, "detail": {"RCN": "Try to read daily.", "SST": "A story from a book before bed.", "HNZ": "Read to them every day.", "WHO": "When your child is sitting still, reading and storytelling with a caregiver are encouraged."}},
  {"id": "TK13", "section": "talk", "text": "Tell and make up stories together.", "says": {"NHS": ["nhs-talk-3-5"], "AAP": ["aap-power-of-play"], "RCN": ["rcn-talking-play-preschoolers", "rcn-reading-preschoolers"]}, "range": {"AAP": "4 to 6 years (the page's '4 to 6 years old' section)"}},
  {"id": "TK9", "section": "talk", "text": "Sing songs and rhymes together.", "says": {"HSE": ["hse-play-3-5y"], "AAP": ["aap-power-of-play"], "RCN": ["rcn-talking-play-preschoolers"], "NL": ["nji-kleuter-taal"], "KH": ["kidshealth-how-children-learn"]}, "range": {"AAP": "4 to 6 years (the page's '4 to 6 years old' section)", "NL": "4 to 6 years", "KH": "no age given"}},
  {"id": "LB1", "section": "talk", "text": "Visit the library together to borrow books.", "says": {"NHS": ["nhs-talk-3-5"], "HSE": ["hse-learning-through-play"], "AAP": ["aap-share-books-preschooler"], "RCN": ["rcn-talking-play-preschoolers"], "NL": ["nji-kleuter-taal"], "HNZ": ["healthnz-he7012"]}, "range": {"HSE": "no age given", "NL": "4 to 6 years"}},
  {"id": "TK11", "section": "talk", "text": "Talk, read and sing with your child in the language or languages you speak at home.", "says": {"NHS": ["nhs-talk-3-5"], "HSE": ["hse-communication-2-5y"], "RCN": ["rcn-talking-play-preschoolers", "rcn-reading-preschoolers"], "NL": ["nji-kleuter-taal"]}, "range": {"NL": "4 to 6 years"}},
  {"id": "PL1", "section": "play", "text": "Play is how young children learn and develop.", "says": {"HSE": ["hse-types-of-play", "hse-learning-through-play"], "AAP": ["aap-power-of-play"], "RCN": ["rcn-talking-play-preschoolers", "rcn-movement-play-preschoolers"], "NL": ["nji-kleuter-spelen"], "1177": ["1177-leka"], "KH": ["kidshealth-how-children-learn"]}, "range": {"HSE": "no age given", "AAP": "no age given", "NL": "4 to 6 years", "KH": "no age given"}},
  {"id": "PL2", "section": "play", "text": "Give your child time for free play that they choose and lead themselves.", "says": {"AAP": ["aap-power-of-play"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-emotions-play-preschoolers"], "1177": ["1177-leka"]}, "range": {"AAP": "4 to 6 years (the page's '4 to 6 years old' section)", "CPS": "no age given"}},
  {"id": "PL3", "section": "play", "text": "Encourage pretend play, such as dressing up or playing shops.", "says": {"NHS": ["nhs-talk-3-5"], "HSE": ["hse-communication-2-5y", "hse-play-3-5y"], "AAP": ["aap-power-of-play"], "RCN": ["rcn-emotions-play-preschoolers"], "1177": ["1177-leka"]}, "range": {"AAP": "4 to 6 years (the page's '4 to 6 years old' section)"}},
  {"id": "PL7", "section": "play", "text": "Give your child chances for creative play, such as drawing, painting, music and making things.", "says": {"HSE": ["hse-play-3-5y", "hse-types-of-play"], "AAP": ["aap-power-of-play"], "RCN": ["rcn-screen-time-2-5", "rcn-emotions-play-preschoolers"], "1177": ["1177-leka"]}, "range": {"AAP": "4 to 6 years (the page's '4 to 6 years old' section)"}},
  {"id": "PL8", "section": "play", "text": "Give your child chances to play with other children, for example at playgroups or on playdates.", "says": {"HSE": ["hse-types-of-play", "hse-stages-of-play", "hse-physical-activity"], "AAP": ["aap-power-of-play"], "CPS": ["cps-physical-activity-preschooler"], "RCN": ["rcn-screen-time-2-5"], "NL": ["nji-kleuter-spelen"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-activity-3y", "hpb-activity-preschooler"]}, "range": {"AAP": "4 to 6 years (the page's '4 to 6 years old' section)", "NL": "4 to 6 years"}},
  {"id": "PL8f", "section": "play", "text": "Don't force your child to play with other children: it comes with time (agreed for 4-year-olds).", "says": {"HSE": ["hse-stages-of-play"], "NL": ["nji-kleuter-spelen"]}, "range": {"HSE": "no age given", "NL": "4 to 6 years"}},
  {"id": "PL9", "section": "play", "text": "Let your child help with everyday jobs, such as cooking and tidying.", "says": {"NHS": ["nhs-talk-3-5"], "HSE": ["hse-communication-2-5y", "hse-play-3-5y", "hse-learning-through-play"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-connecting-preschooler"], "HPB": ["hpb-activity-3y"]}, "range": {"CPS": "no age given", "HPB": "3-year-olds"}},
  {"id": "PL10", "section": "play", "text": "Spend some time with your child every day, focused on them and doing things they enjoy.", "says": {"HSE": ["hse-communication-2-5y"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-connecting-preschooler"], "1177": ["1177-leka"], "HNZ": ["healthnz-he7012"]}, "range": {"CPS": "no age given"}, "detail": {"HSE": "5 to 10 minutes of special time each day.", "1177": "Play together at least 15 minutes a day.", "HNZ": "Without interruptions."}},
  {"id": "PL11", "section": "play", "text": "Play games together as a family, such as board games.", "says": {"HSE": ["hse-types-of-play"], "RCN": ["rcn-connecting-preschooler"], "NL": ["nji-kleuter-spelen"]}, "range": {"HSE": "no age given", "NL": "4 to 6 years"}},
  {"id": "PL14", "section": "play", "text": "When children quarrel while playing, you don't need to step in at once; step in if it gets out of hand or someone could get hurt (agreed for 4-year-olds).", "says": {"NL": ["nji-kleuter-spelen"], "1177": ["1177-leka"]}, "range": {"NL": "4 to 6 years"}, "detail": {"1177": "Only step in if someone could get hurt."}},
  {"id": "Q1", "section": "play", "text": "Take your child's questions seriously; if you don't know the answer, find out together, for example from a library book.", "says": {"AAP": ["aap-cognitive-preschool"], "RCN": ["rcn-connecting-preschooler"]}},
  {"id": "PA1", "section": "move", "text": "Children of this age need at least 3 hours of physical activity a day, spread through the day.", "says": {"HSE": ["hse-physical-activity"], "CPS": ["cps-physical-activity-preschooler"], "RCN": ["rcn-movement-play-preschoolers"], "HPB": ["hpb-activity-preschooler", "hpb-activity-3y"], "WHO": ["who-pa-sleep-under5-2019"]}},
  {"id": "PA2", "section": "move", "text": "This should include at least an hour of energetic play that gets them out of breath.", "says": {"HSE": ["hse-physical-activity"], "CPS": ["cps-physical-activity-preschooler"], "HPB": ["hpb-activity-3y"], "WHO": ["who-pa-sleep-under5-2019"]}, "range": {"HPB": "3-year-olds"}, "detail": {"HSE": "By age 3.", "CPS": "By the time children are 5.", "WHO": "At least 60 minutes of moderate- to vigorous-intensity activity for 3- to 4-year-olds."}},
  {"id": "PL6", "section": "move", "text": "Play outdoors often.", "says": {"HSE": ["hse-development-through-play", "hse-types-of-play", "hse-physical-activity"], "AAP": ["aap-power-of-play", "aap-preschool-activity"], "CPS": ["cps-physical-activity-preschooler"], "RCN": ["rcn-movement-play-preschoolers", "rcn-screen-time-2-5"], "1177": ["1177-leka"], "HPB": ["hpb-activity-preschooler", "hpb-activity-3y"]}, "range": {"HSE": "no age given"}, "detail": {"RCN": "Several times a day.", "HPB": "At least 2 hours of outdoor play (for 3-year-olds)."}},
  {"id": "PA3", "section": "move", "text": "Avoid long periods of sitting still, for example in a car seat or buggy.", "says": {"HSE": ["hse-physical-activity"], "CPS": ["cps-physical-activity-preschooler"], "RCN": ["rcn-movement-play-preschoolers"], "WHO": ["who-pa-sleep-under5-2019"]}, "range": {"HSE": "no age given"}, "detail": {"CPS": "No more than an hour at a time.", "RCN": "No more than an hour at a time.", "WHO": "Not restrained for more than an hour at a time."}},
  {"id": "PA4", "section": "move", "text": "Be active yourself: children copy what they see you do.", "says": {"RCN": ["rcn-movement-play-preschoolers"], "HPB": ["hpb-activity-3y", "hpb-activity-preschooler"]}},
  {"id": "PA5", "section": "move", "text": "Be active together as a family.", "says": {"HSE": ["hse-physical-activity"], "AAP": ["aap-preschool-activity"]}, "range": {"HSE": "no age given"}},
  {"id": "RP1", "section": "move", "text": "Some risky play, such as climbing and balancing, helps children learn their own limits.", "says": {"CPS": ["cps-risky-play"], "RCN": ["rcn-movement-play-preschoolers"]}, "range": {"CPS": "no age given"}},
  {"id": "SC2", "section": "screens", "text": "Keep screen time to an hour a day or less.", "says": {"NHS": ["nhs-sentences-2-3", "nhs-toddler-activities", "nhs-talk-3-5"], "AAP": ["aap-toy-tips"], "CPS": ["cps-screen-time-young-children", "cps-physical-activity-preschooler"], "NL": ["nji-goede-schermtijd"], "SST": ["sst-skaermbrug"], "1177": ["se-1177-utveckling-2-3-ar", "1177-barn-och-skarmar"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-screen-use-habits"], "WHO": ["who-pa-sleep-under5-2019"]}, "range": {"NL": "4 to 6 years"}, "detail": {"NL": "About an hour, spread over the day (4- to 6-year-olds).", "SST": "At most 1 hour a day in free time for 2- to 4-year-olds; less is better.", "HPB": "Less than 1 hour a day outside school (18 months to 6 years).", "WHO": "No more than 1 hour; less is better."}, "note": "Spain's AEP advises no screens at all until age 6. An AAP page last updated in 2009 says no more than 2 hours a day; the AAP's newer pages say less than 1 hour."},
  {"id": "SC3", "section": "screens", "text": "If your child uses screens, watch together and talk about what you see.", "says": {"HSE": ["hse-communication-2-5y"], "AAP": ["aap-avoid-tv-before-2"], "CPS": ["cps-screen-time-young-children"], "RCN": ["rcn-talking-play-preschoolers"], "NL": ["nji-goede-schermtijd", "nji-kleuter-media"], "1177": ["1177-barn-och-skarmar"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-abcs-screen-time", "hpb-screen-use-habits"]}},
  {"id": "SC4", "section": "screens", "text": "Choose good-quality programmes and apps that suit your child's age.", "says": {"NHS": ["nhs-toddler-activities"], "AAP": ["aap-avoid-tv-before-2", "aap-preschool-activity"], "CPS": ["cps-screen-time-young-children"], "RCN": ["rcn-talking-play-preschoolers"], "NL": ["nji-kleuter-media"], "1177": ["1177-barn-och-skarmar"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-screen-use-habits"]}, "range": {"NL": "4 to 6 years"}},
  {"id": "SC10", "section": "screens", "text": "Balance screen time with other activities, such as active play, reading and time with others.", "says": {"AAP": ["aap-preschool-activity", "aap-power-of-play"], "RCN": ["rcn-talking-play-preschoolers", "rcn-screen-time-2-5"], "NL": ["nji-kleuter-media"], "HPB": ["hpb-abcs-screen-time"]}, "range": {"NL": "4 to 6 years", "HPB": "no age given"}},
  {"id": "SC11", "section": "screens", "text": "Make family rules about when, where and for how long screens are used.", "says": {"AAP": ["aap-power-of-play"], "CPS": ["cps-physical-activity-preschooler"], "RCN": ["rcn-screen-time-2-5"], "NL": ["nji-kleuter-media"], "HPB": ["hpb-abcs-screen-time"]}, "range": {"AAP": "4 to 6 years (the page's '4 to 6 years old' section)", "NL": "4 to 6 years", "HPB": "no age given"}},
  {"id": "SC8", "section": "screens", "text": "Keep mealtimes free of screens.", "says": {"AAP": ["aap-preschool-activity"], "RCN": ["rcn-screen-time-2-5"], "SST": ["sst-skaermbrug"], "AEP": ["aep-pantallas-2025"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-abcs-screen-time"]}, "range": {"HPB": "no age given"}},
  {"id": "SC9", "section": "screens", "text": "Keep screens out of your child's bedroom.", "says": {"AAP": ["aap-preschool-activity"], "CPS": ["cps-physical-activity-preschooler"], "RCN": ["rcn-screen-time-2-5"], "1177": ["1177-barn-och-skarmar"]}, "range": {"1177": "no age given"}},
  {"id": "SC13", "section": "screens", "text": "Have some screen-free times or places at home.", "says": {"HSE": ["hse-physical-activity"], "AAP": ["aap-preschool-activity"]}, "range": {"HSE": "no age given"}},
  {"id": "SC5", "section": "screens", "text": "Don't leave the TV or other screens on in the background.", "says": {"HSE": ["hse-communication-2-5y"], "CPS": ["cps-screen-time-young-children"], "RCN": ["rcn-screen-time-2-5"]}},
  {"id": "SC6", "section": "screens", "text": "Be a good role model with your own screen use.", "says": {"AAP": ["aap-preschool-activity"], "CPS": ["cps-screen-time-young-children"], "RCN": ["rcn-screen-time-2-5"], "NL": ["nji-kleuter-media"], "SST": ["sst-skaermbrug"], "AEP": ["aep-pantallas-2025"], "HPB": ["hpb-abcs-screen-time"]}, "range": {"NL": "4 to 6 years", "HPB": "no age given"}},
  {"id": "SC15", "section": "screens", "text": "Keep screen sessions short, with breaks, spread over the day (agreed for 4-year-olds).", "says": {"RCN": ["rcn-screen-time-2-5"], "NL": ["nji-goede-schermtijd"]}, "range": {"NL": "4 to 6 years"}, "detail": {"NL": "Short moments of, for example, 15 minutes."}},
  {"id": "SC7", "section": "screens", "text": "Try not to use screens to calm or distract your child.", "says": {"CPS": ["cps-screen-time-young-children"], "1177": ["1177-barn-och-skarmar"]}},
  {"id": "HL2", "section": "help", "text": "If your child doesn't play, or isn't interested in other children, or you have questions about their play, talk to your child health nurse or doctor.", "says": {"RCN": ["rcn-movement-play-preschoolers", "rcn-emotions-play-preschoolers"], "1177": ["1177-leka"]}},
  {"id": "HL1", "section": "help", "text": "If you are worried about your child's talking, get advice early from your health visitor, nurse, doctor or a speech and language therapist.", "says": {"NHS": ["nhs-talk-3-5"], "RCN": ["rcn-talking-play-preschoolers"], "NL": ["nji-kleuter-taal"]}, "range": {"NL": "4 to 6 years"}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "talk", theme: "talking", title: "Talking and reading together", intro: "Ages are given where bodies' pages are only about part of the time between the third and fifth birthdays." },
  { id: "play", theme: "play", title: "Play" },
  { id: "move", theme: "moving", title: "Being active" },
  { id: "screens", theme: "screens", title: "Screens" },
  { id: "help", theme: "help", title: "Talking, play and development" },
];

/** This topic, for the age page (themes.ts, and the 3–5 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "play", title: "Play, talking and screens", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: [],
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [36, 60];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "TK0": {"NHS": [[36, 60]], "RCN": [[36, 60]], "NL": [[48, 72]]},
  "TK0s": {"HSE": [[24, 60]], "RCN": [[36, 60]], "NL": [[48, 72]]},
  "TK1": {"NHS": [[36, 60]], "HSE": [[24, 60], null], "NL": [[48, 72]]},
  "TK2": {"NHS": [[36, 60]], "HSE": [[24, 60]], "RCN": [[36, 60]], "1177": [[0, 132]], "HNZ": [[36, 60]]},
  "TK6": {"NHS": [[36, 60]], "HSE": [[24, 60]]},
  "TK5": {"HSE": [[24, 60]], "RCN": [[36, 60]], "NL": [[48, 72]]},
  "TK4": {"HSE": [[24, 60]], "NL": [[48, 72]]},
  "TK8": {"NHS": [[36, 60]], "HSE": [[24, 60]], "AAP": [[36, 60]], "RCN": [[36, 60]], "NL": [[48, 72]], "SST": [[24, 60]], "HNZ": [[36, 60]], "WHO": [[36, 60]], "KH": [null]},
  "TK13": {"NHS": [[36, 60]], "AAP": [[48, 72]], "RCN": [[36, 60]]},
  "TK9": {"HSE": [[36, 60]], "AAP": [[48, 72]], "RCN": [[36, 60]], "NL": [[48, 72]], "KH": [null]},
  "LB1": {"NHS": [[36, 60]], "HSE": [null], "AAP": [[36, 60]], "RCN": [[36, 60]], "NL": [[48, 72]], "HNZ": [[36, 60]]},
  "TK11": {"NHS": [[36, 60]], "HSE": [[24, 60]], "RCN": [[36, 60]], "NL": [[48, 72]]},
  "PL1": {"HSE": [null], "AAP": [null], "RCN": [[36, 60]], "NL": [[48, 72]], "1177": [[0, 132]], "KH": [null]},
  "PL2": {"AAP": [[48, 72]], "CPS": [null], "RCN": [[36, 60]], "1177": [[0, 132]]},
  "PL3": {"NHS": [[36, 60]], "HSE": [[24, 60], [36, 60]], "AAP": [[48, 72]], "RCN": [[36, 60]], "1177": [[0, 132]]},
  "PL7": {"HSE": [[36, 60], null], "AAP": [[48, 72]], "RCN": [[24, 60], [36, 60]], "1177": [[0, 132]]},
  "PL8": {"HSE": [[36, 60], null], "AAP": [[48, 72]], "CPS": [[36, 60]], "RCN": [[24, 60]], "NL": [[48, 72]], "HNZ": [[36, 60]], "HPB": [[36, 48], [36, 72]]},
  "PL8f": {"HSE": [null], "NL": [[48, 72]]},
  "PL9": {"NHS": [[36, 60]], "HSE": [[24, 60], [36, 60], null], "CPS": [null], "RCN": [[36, 60]], "HPB": [[36, 48]]},
  "PL10": {"HSE": [[24, 60]], "CPS": [null], "RCN": [[36, 60]], "1177": [[0, 132]], "HNZ": [[36, 60]]},
  "PL11": {"HSE": [null], "RCN": [[36, 60]], "NL": [[48, 72]]},
  "PL14": {"NL": [[48, 72]], "1177": [[0, 132]]},
  "Q1": {"AAP": [[36, 60]], "RCN": [[36, 60]]},
  "PA1": {"HSE": [[36, 60]], "CPS": [[36, 60]], "RCN": [[36, 60]], "HPB": [[36, 48], [36, 72]], "WHO": [[36, 60]]},
  "PA2": {"HSE": [[36, 60]], "CPS": [[36, 60]], "HPB": [[36, 48]], "WHO": [[36, 60]]},
  "PL6": {"HSE": [null], "AAP": [[36, 60], null], "CPS": [[36, 60]], "RCN": [[24, 60], [36, 60]], "1177": [[0, 132]], "HPB": [[36, 48], [36, 72]]},
  "PA3": {"HSE": [null], "CPS": [[36, 60]], "RCN": [[36, 60]], "WHO": [[36, 60]]},
  "PA4": {"RCN": [[36, 60]], "HPB": [[36, 48], [36, 72]]},
  "PA5": {"HSE": [null], "AAP": [[36, 60]]},
  "RP1": {"CPS": [null], "RCN": [[36, 60]]},
  "SC2": {"NHS": [[24, 60]], "AAP": [[24, 60]], "CPS": [[24, 60]], "NL": [[48, 72]], "SST": [[24, 60]], "1177": [[24, 60]], "HNZ": [[36, 60]], "HPB": [[18, 72]], "WHO": [[36, 60]]},
  "SC3": {"HSE": [[24, 60]], "AAP": [[24, 60]], "CPS": [[12, 60]], "RCN": [[36, 60]], "NL": [[0, 216], [48, 72]], "1177": [[24, 60]], "HNZ": [[36, 60]], "HPB": [[18, 84], null]},
  "SC4": {"NHS": [[24, 60]], "AAP": [[24, 60], [36, 60]], "CPS": [[12, 60]], "RCN": [[36, 60]], "NL": [[48, 72]], "1177": [[24, 60]], "HNZ": [[36, 60]], "HPB": [[18, 84]]},
  "SC10": {"AAP": [[36, 60], [48, 72]], "RCN": [[24, 60], [36, 60]], "NL": [[48, 72]], "HPB": [null]},
  "SC11": {"AAP": [[48, 72]], "CPS": [[36, 60]], "RCN": [[24, 60]], "NL": [[48, 72]], "HPB": [null]},
  "SC8": {"AAP": [[36, 60]], "RCN": [[24, 60]], "SST": [[24, 60]], "AEP": [[0, 216]], "HNZ": [[36, 60]], "HPB": [null]},
  "SC9": {"AAP": [[36, 60]], "CPS": [[36, 60]], "RCN": [[24, 60]], "1177": [null]},
  "SC13": {"HSE": [null], "AAP": [[36, 60]]},
  "SC5": {"HSE": [[24, 60]], "CPS": [[12, 60]], "RCN": [[24, 60]]},
  "SC6": {"AAP": [[36, 60]], "CPS": [[12, 60]], "RCN": [[24, 60]], "NL": [[48, 72]], "SST": [[24, 60]], "AEP": [[0, 216]], "HPB": [null]},
  "SC15": {"RCN": [[24, 60]], "NL": [[48, 72]]},
  "SC7": {"CPS": [[12, 60]], "1177": [[24, 60]]},
  "HL2": {"RCN": [[36, 60]], "1177": [[0, 132]]},
  "HL1": {"NHS": [[36, 60]], "RCN": [[36, 60]], "NL": [[48, 72]]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [

];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {

};
// Points whose agreement holds for only part of 3 to 5 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"TK4": {"from": 48, "to": 60, "words": "agreed for 4-year-olds"}, "PL8f": {"from": 48, "to": 60, "words": "agreed for 4-year-olds"}, "PL14": {"from": 48, "to": 60, "words": "agreed for 4-year-olds"}, "SC15": {"from": 48, "to": 60, "words": "agreed for 4-year-olds"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "nhs-sentences-2-3", body: "NHS", flag: "no date shown" },
  { ref: "nhs-toddler-activities", body: "NHS", flag: "no date shown" },
  { ref: "nji-goede-schermtijd", body: "NL", flag: "no date shown" },
  { ref: "nhs-talk-3-5", body: "NHS", flag: "no date shown" },
  { ref: "nji-kleuter-spelen", body: "NL", flag: "no date shown" },
  { ref: "nji-kleuter-taal", body: "NL", flag: "no date shown" },
  { ref: "nji-kleuter-media", body: "NL", flag: "no date shown" },
  { ref: "aap-share-books-preschooler", body: "AAP", flag: "last Updated 3/27/2013: older than 10 years" },
  { ref: "aap-preschool-activity", body: "AAP", flag: "no date shown" },
  { ref: "aap-cognitive-preschool", body: "AAP", flag: "last Updated 11/2/2009: older than 10 years" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 10 Dec 2026; ledger: project file parenting/3-5y/owner-copies-3-5y.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [
  { id: "rcn-talking-play-preschoolers", file: "rcn_talking-play-preschoolers.html" },
  { id: "rcn-reading-preschoolers", file: "rcn_reading-with-preschoolers.html" },
  { id: "rcn-movement-play-preschoolers", file: "rcn_movement-play-preschoolers.html" },
  { id: "rcn-screen-time-2-5", file: "rcn_healthy-screen-time-2-5-years.html" },
  { id: "nhs-talk-3-5", file: "nhs_learning-to-talk-3-to-5-years.html" },
  { id: "nji-kleuter-spelen", file: "nji_kleuter-spelen.html" },
  { id: "nji-kleuter-taal", file: "nji_kleuter-taalontwikkeling.html" },
  { id: "nji-kleuter-media", file: "nji_kleuter-opgroeien-met-media.html" },
  { id: "aap-share-books-preschooler", file: "aap_share-books-with-your-preschooler.html" },
  { id: "aap-preschool-activity", file: "aap_preschool-activity.html" },
  { id: "cps-risky-play", file: "cps_risky-play.html" },
  { id: "cps-physical-activity-preschooler", file: "cps_physical-activity-for-your-preschooler.html" },
  { id: "hse-play-3-5y", file: "hse_play-3-5-years.html" },
  { id: "hse-learning-through-play", file: "hse_learning-through-play.html" },
  { id: "hse-stages-of-play", file: "hse_stages-of-play.html" },
  { id: "hse-physical-activity", file: "hse_physical-activity.html" },
  { id: "1177-barn-och-skarmar", file: "1177_barn-och-skarmar.html" },
  { id: "sst-skaermbrug", file: "sst_skaermbrug-i-fritiden.html" },
  { id: "hpb-abcs-screen-time", file: "hpb_abcs-of-healthy-screen-time.html" },
  { id: "hpb-screen-use-habits", file: "hpb_healthy-screen-use-habits.html" },
  { id: "hpb-activity-preschooler", file: "hpb_activity-ideas-pre-schooler.html" },
  { id: "hpb-activity-3y", file: "hpb_activity-ideas-3-year-old.html" },
  { id: "kidshealth-how-children-learn", file: "kidshealth_learning-development.html" },
  { id: "cps-self-esteem", file: "cps_foster-self-esteem.html" },
  { id: "rcn-emotions-play-preschoolers", file: "rcn_emotions-play-preschoolers.html" },
  { id: "rcn-connecting-preschooler", file: "rcn_connecting-with-your-preschooler.html" },
  { id: "aap-cognitive-preschool", file: "aap_cognitive-development-preschool.html" },
];
