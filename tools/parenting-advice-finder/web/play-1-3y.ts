// Play, talking and screens, 1–3 years (first to third birthday): what public health and professional bodies advise
// parents about playing and talking with toddlers and about screen time.
// 6 Dec 2026: FIRST PASS by Claude (Opus 5.5) under the owner's delegation of parenting review calls (5 Dec 2026);
// INDEPENDENT CHECK by a separate session (Opus 5.5, 6 Dec 2026; project file parenting/1-3y/play-1-3y-independent-check.md),
// applied the same day. Not on any page yet. Every tick was matched by program to the owner's copy; the
// exact words are in the project file parenting/1-3y/play-1-3y-first-pass-quotes.md. This file is generated: change
// parenting/1-3y/scripts/build_play.py (project files), not this file.
// 2 Jan 2027: edited here by hand, not by the build script: KidsHealth (New Zealand) and WHO's guideline (1 to 2 years)
// added, and CPS self-esteem on PL2 and PL9 (project file parenting/review-fixes-4-6/evidence_1_3y.py). TK7 stays at two
// bodies: the eating pages that offer choices are about fussy eating, not talking (they count on eating R8). The AAP's
// screen pages are from 2016 and 2019; its 2026 policy has not been read (notes on SC1, SC1b, SC2 and SC5).
// Bodies: ten (NHS, Ireland's HSE, the American Academy of Pediatrics, the Canadian Paediatric Society, Raising
// Children Network, the Netherlands Youth Institute, the Spanish Paediatric Association, Sweden's 1177, Health New
// Zealand's book and Singapore's HPB). Brazil's and Taiwan's handbooks also advise on screens; they were read only in
// text not checked against a copy, so they are not counted (limit). The NJi knowledge page on media use may be written
// for professionals as well as parents (its audience isn't stated). UNICEF's
// screens page was read and not counted (see NOT_SHOWN in the quotes file).
// Age (safeguard for wide bands, owner's decision of 6 Dec 2026, applied as in behaviour-1-3y.ts): NHS by its 1 to 2
// and 2 to 3 years pages, its screen lines 2 to 5 years; HSE by its 12 to 24 months and 2 to 5 years pages, its play
// pages 1 to 2 years or no age; AAP by the age heading or the age each line names; CPS young children, its screen limits
// by age; Raising Children Network by its "Suitable for" labels; NJi babies and toddlers (0 to 4), its screen-time
// advice by age; Spain 0 to 6 years; 1177's "one to three years" section, its general advice as children up to 10.
// Calls (for ../DECISIONS.md): one "Bodies differ" point, SC1b (18 months to 2 years: no screens v up to an hour a day,
// HSE and HPB; AAP's 2019 page on the first side, its 2016 article in the note). SC1 (no screens) holds under 18
// months; SC2 (an hour or less) from 2. Spain's no screens until 6 is in SC2's note. One AAP page is from 2009 (flagged).
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "NL" | "AEP"
  | "1177" | "HNZ" | "HPB"
  | "KH" | "WHO";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-first-words-1-2", "nhs-sentences-2-3", "nhs-toddler-activities"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-communication-12-24m", "hse-communication-2-5y", "hse-play-1-2y", "hse-development-through-play", "hse-types-of-play"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-power-of-play", "aap-toy-tips", "aap-avoid-tv-before-2", "aap-5cs-toddlers", "aap-language-2y", "aap-toddler-activity"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-screen-time-young-children", "cps-busy-toddler", "cps-self-esteem"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-toddlers-at-play", "rcn-talking-play-toddlers", "rcn-imagining-play-toddlers", "rcn-movement-play-toddlers", "rcn-thinking-play-toddlers", "rcn-screen-time-0-2"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-mediagebruik-babys-peuters", "nji-goede-schermtijd", "nji-vermaak-zonder-scherm"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-pantallas-2025"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["1177-leka", "se-1177-utveckling-1-2-ar", "se-1177-utveckling-2-3-ar"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-toddler-19-24m"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-how-children-learn"] },
  { code: "WHO", name: "World Health Organization", country: "International", refs: ["who-pa-sleep-under5-2019"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "AEP", "1177"];

export type Section = "talk" | "play" | "screens" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project file parenting/1-3y/scripts/build_behaviour.py): one point per line.
export const POINTS: Point[] = [
  {"id": "TK0", "section": "talk", "text": "Children learn to talk at different ages, and small differences are usually nothing to worry about.", "says": {"NHS": ["nhs-first-words-1-2", "nhs-sentences-2-3"], "AAP": ["aap-language-2y"], "RCN": ["rcn-talking-play-toddlers"]}, "range": {"AAP": "2-year-olds"}},
  {"id": "TK1", "section": "talk", "text": "Talk with your child about the everyday things you are doing together.", "says": {"NHS": ["nhs-first-words-1-2", "nhs-sentences-2-3"], "HSE": ["hse-communication-12-24m", "hse-communication-2-5y", "hse-development-through-play"], "RCN": ["rcn-talking-play-toddlers"], "NL": ["nji-vermaak-zonder-scherm"]}},
  {"id": "TK2", "section": "talk", "text": "Follow your child's lead when you play, and talk about what they are doing.", "says": {"NHS": ["nhs-sentences-2-3", "nhs-toddler-activities"], "HSE": ["hse-communication-12-24m", "hse-communication-2-5y"], "RCN": ["rcn-talking-play-toddlers", "rcn-thinking-play-toddlers"], "1177": ["1177-leka"]}},
  {"id": "TK3", "section": "talk", "text": "When your child says a word, repeat it and add a word or two.", "says": {"NHS": ["nhs-sentences-2-3"], "HSE": ["hse-communication-12-24m", "hse-communication-2-5y"], "RCN": ["rcn-talking-play-toddlers"]}, "range": {"NHS": "2 to 3 years"}},
  {"id": "TK4", "section": "talk", "text": "When your child gets a word or sound wrong, reply naturally using the right words (agreed for 2-year-olds).", "says": {"NHS": ["nhs-sentences-2-3"], "HSE": ["hse-communication-2-5y"]}, "range": {"NHS": "2 to 3 years", "HSE": "2 to 5 years"}, "detail": {"NHS": "No need to correct them, just talk naturally."}},
  {"id": "TK5", "section": "talk", "text": "Pause after you speak, to give your child time to reply (agreed for 1-year-olds).", "says": {"HSE": ["hse-communication-12-24m"], "CPS": ["cps-busy-toddler"], "RCN": ["rcn-talking-play-toddlers"]}, "range": {"HSE": "12 to 24 months", "CPS": "second year of life"}},
  {"id": "TK6", "section": "talk", "text": "Comment on what your child is doing rather than asking lots of questions or directing their play.", "says": {"NHS": ["nhs-toddler-activities"], "HSE": ["hse-communication-12-24m", "hse-communication-2-5y"]}},
  {"id": "TK7", "section": "talk", "text": "Offer simple choices, such as between two foods (agreed for 1-year-olds).", "says": {"NHS": ["nhs-first-words-1-2", "nhs-sentences-2-3"], "HSE": ["hse-communication-12-24m"]}, "range": {"HSE": "12 to 24 months"}},
  {"id": "TK8", "section": "talk", "text": "Read and look at books together, and talk about the pictures and the story.", "says": {"NHS": ["nhs-first-words-1-2", "nhs-sentences-2-3"], "HSE": ["hse-communication-12-24m", "hse-communication-2-5y"], "AAP": ["aap-power-of-play", "aap-language-2y"], "CPS": ["cps-busy-toddler"], "RCN": ["rcn-toddlers-at-play", "rcn-talking-play-toddlers"], "NL": ["nji-mediagebruik-babys-peuters"], "1177": ["1177-leka"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-how-children-learn"], "WHO": ["who-pa-sleep-under5-2019"]}, "range": {"CPS": "second year of life", "KH": "no age given"}, "detail": {"AAP": "Regularly; make reading part of your everyday routine.", "RCN": "Every day."}},
  {"id": "TK9", "section": "talk", "text": "Sing songs and nursery rhymes together.", "says": {"NHS": ["nhs-first-words-1-2"], "HSE": ["hse-communication-12-24m"], "AAP": ["aap-power-of-play"], "CPS": ["cps-busy-toddler"], "RCN": ["rcn-toddlers-at-play"], "NL": ["nji-vermaak-zonder-scherm"], "1177": ["1177-leka"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-how-children-learn"]}, "range": {"NHS": "1 to 2 years", "HSE": "12 to 24 months", "CPS": "second year of life", "HNZ": "1 to 2 years", "KH": "no age given"}},
  {"id": "TK11", "section": "talk", "text": "Talk with your child in the language or languages you speak at home.", "says": {"NHS": ["nhs-first-words-1-2", "nhs-sentences-2-3"], "HSE": ["hse-communication-12-24m"], "RCN": ["rcn-talking-play-toddlers"]}, "range": {"HSE": "12 to 24 months"}},
  {"id": "PL1", "section": "play", "text": "Play is how toddlers learn about the world and develop their skills.", "says": {"NHS": ["nhs-toddler-activities"], "HSE": ["hse-types-of-play"], "AAP": ["aap-power-of-play"], "RCN": ["rcn-toddlers-at-play", "rcn-talking-play-toddlers"], "1177": ["1177-leka"], "KH": ["kidshealth-how-children-learn"]}, "range": {"HSE": "no age given", "AAP": "no age given", "KH": "no age given"}},
  {"id": "PL2", "section": "play", "text": "Give your child time for free play that they choose and lead themselves.", "says": {"RCN": ["rcn-toddlers-at-play"], "1177": ["1177-leka"]}},
  {"id": "PL3", "section": "play", "text": "Encourage pretend play, for example with dress-up clothes, a toy tea set or everyday things as props.", "says": {"NHS": ["nhs-first-words-1-2", "nhs-sentences-2-3"], "HSE": ["hse-play-1-2y", "hse-communication-2-5y"], "AAP": ["aap-power-of-play"], "RCN": ["rcn-toddlers-at-play", "rcn-imagining-play-toddlers"], "1177": ["1177-leka"]}},
  {"id": "PL4", "section": "play", "text": "Simple, inexpensive things, such as boxes, pots and wooden spoons, make good toys.", "says": {"NHS": ["nhs-first-words-1-2"], "HSE": ["hse-play-1-2y"], "AAP": ["aap-power-of-play", "aap-toy-tips"], "CPS": ["cps-busy-toddler"], "RCN": ["rcn-toddlers-at-play"], "1177": ["1177-leka"]}, "range": {"NHS": "1 to 2 years", "HSE": "1 to 2 years", "CPS": "second year of life"}},
  {"id": "PL5", "section": "play", "text": "Toddlers need to be physically active every day.", "says": {"NHS": ["nhs-toddler-activities"], "HSE": ["hse-types-of-play"], "AAP": ["aap-toddler-activity"], "RCN": ["rcn-movement-play-toddlers"], "NL": ["nji-mediagebruik-babys-peuters"], "WHO": ["who-pa-sleep-under5-2019"]}, "range": {"HSE": "no age given"}, "detail": {"NHS": "Ideally 180 minutes a day; 10 or 20 minutes here and there counts.", "RCN": "At least 3 hours every day (Australian guidelines).", "WHO": "At least 180 minutes a day, spread through the day."}},
  {"id": "PL6", "section": "play", "text": "Play outdoors often.", "says": {"NHS": ["nhs-toddler-activities"], "HSE": ["hse-development-through-play", "hse-types-of-play"], "AAP": ["aap-power-of-play"], "CPS": ["cps-busy-toddler"], "RCN": ["rcn-toddlers-at-play", "rcn-movement-play-toddlers"], "1177": ["1177-leka"]}, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "second year of life"}, "detail": {"1177": "Ideally every day."}},
  {"id": "PL7", "section": "play", "text": "Messy and sensory play, such as with water, sand or playdough, helps toddlers explore.", "says": {"NHS": ["nhs-toddler-activities"], "HSE": ["hse-communication-12-24m", "hse-play-1-2y"], "CPS": ["cps-busy-toddler"], "RCN": ["rcn-toddlers-at-play", "rcn-imagining-play-toddlers"]}, "range": {"HSE": "12 to 24 months", "CPS": "second year of life"}, "note": "Raising Children Network and the Canadian Paediatric Society add: always supervise your toddler around water."},
  {"id": "PL8", "section": "play", "text": "Give your child chances to play with other children, for example at playgrounds or parent and toddler groups.", "says": {"HSE": ["hse-types-of-play"], "AAP": ["aap-power-of-play"]}, "range": {"HSE": "no age given"}},
  {"id": "PL9", "section": "play", "text": "Let your child help with simple everyday jobs, such as tidying up or making a snack.", "says": {"NHS": ["nhs-first-words-1-2", "nhs-sentences-2-3"], "HSE": ["hse-play-1-2y", "hse-communication-2-5y"], "NL": ["nji-vermaak-zonder-scherm"], "CPS": ["cps-self-esteem"]}, "range": {"NL": "2 to 4 years", "CPS": "no age given"}},
  {"id": "PL10", "section": "play", "text": "Set aside a little time every day to play together (agreed for 2-year-olds).", "says": {"HSE": ["hse-communication-2-5y"], "AAP": ["aap-5cs-toddlers"], "1177": ["1177-leka"]}, "range": {"HSE": "2 to 5 years", "AAP": "2 to 4 years"}, "detail": {"HSE": "5 to 10 minutes of special time each day.", "1177": "At least a quarter of an hour a day."}},
  {"id": "SC1", "section": "screens", "text": "Avoid screen time for children under 18 months.", "says": {"NHS": ["nhs-first-words-1-2"], "HSE": ["hse-communication-12-24m"], "AAP": ["aap-toy-tips", "aap-avoid-tv-before-2"], "CPS": ["cps-screen-time-young-children", "cps-busy-toddler"], "RCN": ["rcn-screen-time-0-2", "rcn-toddlers-at-play"], "NL": ["nji-mediagebruik-babys-peuters", "nji-goede-schermtijd"], "AEP": ["aep-pantallas-2025"], "1177": ["se-1177-utveckling-1-2-ar"], "WHO": ["who-pa-sleep-under5-2019"]}, "range": {"NHS": "1 to 2 years", "HSE": "under 18 months", "AAP": "younger than 2", "CPS": "under 2", "RCN": "0 to 2 years", "NL": "up to about 2 years", "AEP": "0 to 6 years", "1177": "under 2", "WHO": "1-year-olds"}, "detail": {"HSE": "Video calls with family and friends are an exception.", "AAP": "Video chat with a distant grandparent or parent is fine (paediatrician's article, 2016).", "CPS": "Video chatting with caring adults is the exception.", "RCN": "Video-chatting with people they know is the exception.", "AEP": "No screens at all until age 6, except for social contact (a video call, a story or a song), always with an adult."}, "note": "The American Academy of Pediatrics' pages counted here are from 2016 and 2019. The Academy updated its guidance on screens in 2026, and this site hasn't read the new policy yet."},
  {"id": "SC1b", "section": "screens", "text": "Bodies differ on screen time between 18 months and 2 years.", "says": {"NHS": ["nhs-first-words-1-2"], "HSE": ["hse-communication-12-24m"], "AAP": ["aap-toy-tips"], "CPS": ["cps-screen-time-young-children", "cps-busy-toddler"], "RCN": ["rcn-screen-time-0-2", "rcn-toddlers-at-play"], "NL": ["nji-mediagebruik-babys-peuters", "nji-goede-schermtijd"], "AEP": ["aep-pantallas-2025"], "1177": ["se-1177-utveckling-1-2-ar"], "HPB": ["hpb-toddler-19-24m"], "WHO": ["who-pa-sleep-under5-2019"]}, "differ": [{"text": "Avoid screens until age 2.", "bodies": ["NHS", "AAP", "CPS", "RCN", "NL", "AEP", "1177", "WHO"]}, {"text": "Up to an hour a day is fine from 18 months.", "bodies": ["HSE", "HPB"]}], "range": {"NHS": "1 to 2 years", "HSE": "18 to 24 months", "AAP": "younger than 2", "CPS": "under 2", "RCN": "0 to 2 years", "NL": "up to about 2 years", "1177": "under 2", "HPB": "18 to 36 months", "WHO": "1-year-olds"}, "detail": {"HSE": "Under 1 hour a day for 18 to 24-month-olds.", "HPB": "No more than 1 hour a day from 18 to 36 months."}, "note": "The American Academy of Pediatrics' side is its 2019 toy-buying report. An American Academy of Pediatrics article by one paediatrician (2016) puts a 1-hour cap from 18 months. The Academy updated its guidance on screens in 2026, and this site hasn't read the new policy yet."},
  {"id": "SC2", "section": "screens", "text": "From age 2, keep screen time to about an hour a day or less.", "says": {"NHS": ["nhs-sentences-2-3", "nhs-toddler-activities"], "AAP": ["aap-toy-tips"], "CPS": ["cps-screen-time-young-children"], "NL": ["nji-goede-schermtijd"], "1177": ["se-1177-utveckling-2-3-ar"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-toddler-19-24m"], "WHO": ["who-pa-sleep-under5-2019"]}, "range": {"NHS": "2 to 5 years", "AAP": "2 years or older", "CPS": "2 to 5 years", "NL": "toddlers (2 to 4 years)", "1177": "2 to 5 years", "HNZ": "2 to 3 years", "HPB": "18 to 36 months", "WHO": "2-year-olds"}, "detail": {"NL": "At most 30 minutes a day, spread over the day."}, "note": "The Spanish Paediatric Association advises no screens at all until age 6. The American Academy of Pediatrics' page counted here is from 2019. The Academy updated its guidance on screens in 2026, and this site hasn't read the new policy yet."},
  {"id": "SC3", "section": "screens", "text": "If your child uses screens, watch together and talk about what you see.", "says": {"HSE": ["hse-communication-2-5y"], "AAP": ["aap-avoid-tv-before-2", "aap-5cs-toddlers"], "CPS": ["cps-screen-time-young-children"], "RCN": ["rcn-thinking-play-toddlers"], "NL": ["nji-goede-schermtijd"], "1177": ["se-1177-utveckling-2-3-ar"]}, "range": {"HSE": "2 to 5 years", "AAP": "2 to 4 years", "RCN": "older toddlers (2 to 3 years)", "1177": "2 to 3 years"}, "note": "The American Academy of Pediatrics' pages counted here include an article from 2016. The Academy updated its guidance on screens in 2026, and this site hasn't read the new policy yet."},
  {"id": "SC4", "section": "screens", "text": "Choose good-quality programmes and apps that suit your child's age.", "says": {"NHS": ["nhs-toddler-activities"], "AAP": ["aap-avoid-tv-before-2", "aap-5cs-toddlers"], "CPS": ["cps-screen-time-young-children"], "RCN": ["rcn-thinking-play-toddlers"], "NL": ["nji-mediagebruik-babys-peuters"]}, "range": {"NHS": "2 to 5 years", "AAP": "2 to 4 years", "RCN": "older toddlers (2 to 3 years)"}, "note": "The American Academy of Pediatrics' pages counted here include an article from 2016. The Academy updated its guidance on screens in 2026, and this site hasn't read the new policy yet."},
  {"id": "SC5", "section": "screens", "text": "Don't leave the TV or other screens on in the background, especially when you are playing or talking together.", "says": {"HSE": ["hse-communication-12-24m", "hse-communication-2-5y"], "AAP": ["aap-avoid-tv-before-2"], "CPS": ["cps-screen-time-young-children"], "RCN": ["rcn-screen-time-0-2"], "NL": ["nji-mediagebruik-babys-peuters"]}, "range": {"RCN": "0 to 2 years"}, "note": "The American Academy of Pediatrics' page counted here is an article from 2016. The Academy updated its guidance on screens in 2026, and this site hasn't read the new policy yet."},
  {"id": "SC6", "section": "screens", "text": "Be a good role model with your own screen use.", "says": {"CPS": ["cps-screen-time-young-children"], "RCN": ["rcn-screen-time-0-2"], "NL": ["nji-mediagebruik-babys-peuters"], "AEP": ["aep-pantallas-2025"]}, "range": {"RCN": "0 to 2 years"}},
  {"id": "SC7", "section": "screens", "text": "Try not to use screens to calm or distract your child when they are upset (agreed for 2-year-olds).", "says": {"AAP": ["aap-5cs-toddlers"], "CPS": ["cps-screen-time-young-children"]}, "range": {"AAP": "2 to 4 years"}},
  {"id": "HL1", "section": "help", "text": "If you are worried about your child's talking or development, get advice early from your health visitor, doctor or a speech and language therapist.", "says": {"NHS": ["nhs-first-words-1-2", "nhs-sentences-2-3"], "AAP": ["aap-language-2y"], "RCN": ["rcn-talking-play-toddlers", "rcn-thinking-play-toddlers"]}, "range": {"AAP": "2-year-olds"}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "talk", theme: "talking", title: "Talking together", intro: "Ages are given where bodies' pages are only about part of the time between the first and third birthdays." },
  { id: "play", theme: "play", title: "Play" },
  { id: "screens", theme: "screens", title: "Screens" },
  { id: "help", theme: "help", title: "Talking and development" },
];

/** This topic, for the age page (themes.ts, and the 1–3 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "play", title: "Play, talking and screens", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: [],
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [12, 36];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "TK0": {"NHS": [[12, 24], [24, 36]], "AAP": [[24, 36]], "RCN": [[12, 36]]},
  "TK1": {"NHS": [[12, 24], [24, 36]], "HSE": [[12, 24], [24, 60], null], "RCN": [[12, 36]], "NL": [[0, 48]]},
  "TK2": {"NHS": [[12, 36], [24, 36]], "HSE": [[12, 24], [24, 60]], "RCN": [[12, 36]], "1177": [[0, 132]]},
  "TK3": {"NHS": [[24, 36]], "HSE": [[12, 24], [24, 60]], "RCN": [[12, 36]]},
  "TK4": {"NHS": [[24, 36]], "HSE": [[24, 60]]},
  "TK5": {"HSE": [[12, 24]], "CPS": [[12, 24]], "RCN": [[12, 36]]},
  "TK6": {"NHS": [[12, 36]], "HSE": [[12, 24], [24, 60]]},
  "TK7": {"NHS": [[12, 24], [24, 36]], "HSE": [[12, 24]]},
  "TK8": {"NHS": [[12, 24], [24, 36]], "HSE": [[12, 24], [24, 60]], "AAP": [[12, 36], [24, 36]], "CPS": [[12, 24]], "RCN": [[12, 36]], "NL": [[0, 48]], "1177": [[12, 36]], "HNZ": [[12, 24], [24, 36]], "KH": [null], "WHO": [[12, 36]]},
  "TK9": {"NHS": [[12, 24]], "HSE": [[12, 24]], "AAP": [[12, 36]], "CPS": [[12, 24]], "RCN": [[12, 36]], "NL": [[0, 48]], "1177": [[12, 36]], "HNZ": [[12, 24]], "KH": [null]},
  "TK11": {"NHS": [[12, 24], [24, 36]], "HSE": [[12, 24]], "RCN": [[12, 36]]},
  "PL1": {"NHS": [[12, 36]], "HSE": [null], "AAP": [null], "RCN": [[12, 36]], "1177": [[0, 132]], "KH": [null]},
  "PL2": {"RCN": [[12, 36]], "1177": [[0, 132]]},
  "PL3": {"NHS": [[12, 24], [24, 36]], "HSE": [[12, 24], [24, 60]], "AAP": [[12, 36]], "RCN": [[12, 36]], "1177": [[12, 36]]},
  "PL4": {"NHS": [[12, 24]], "HSE": [[12, 24]], "AAP": [[12, 36], null], "CPS": [[12, 24]], "RCN": [[12, 36]], "1177": [[0, 132]]},
  "PL5": {"NHS": [[12, 36]], "HSE": [null], "AAP": [[12, 36]], "RCN": [[12, 36]], "NL": [[0, 48]], "WHO": [[12, 36]]},
  "PL6": {"NHS": [[12, 36]], "HSE": [null], "AAP": [null], "CPS": [[12, 24]], "RCN": [[12, 36]], "1177": [[0, 132], [12, 36]]},
  "PL7": {"NHS": [[12, 36]], "HSE": [[12, 24]], "CPS": [[12, 24]], "RCN": [[12, 36]]},
  "PL8": {"HSE": [null], "AAP": [[12, 36]]},
  "PL9": {"NHS": [[12, 24], [24, 36]], "HSE": [[12, 24], [24, 60]], "NL": [[24, 48]], "CPS": [null]},
  "PL10": {"HSE": [[24, 60]], "AAP": [[24, 48]], "1177": [[0, 132]]},
  "SC1": {"NHS": [[12, 18]], "HSE": [[12, 18]], "AAP": [[12, 18]], "CPS": [[12, 18]], "RCN": [[12, 18]], "NL": [[12, 18]], "AEP": [[12, 18]], "1177": [[12, 18]], "WHO": [[12, 18]]},
  "SC1b": {"NHS": [[12, 24]], "HSE": [[18, 24]], "AAP": [[12, 24]], "CPS": [[12, 24]], "RCN": [[0, 24], [12, 24]], "NL": [[0, 24]], "AEP": [[0, 72]], "1177": [[12, 24]], "HPB": [[18, 36]], "WHO": [[12, 24]]},
  "SC2": {"NHS": [[24, 60]], "AAP": [[24, 60]], "CPS": [[24, 60]], "NL": [[24, 48]], "1177": [[24, 60]], "HNZ": [[24, 36]], "HPB": [[18, 36]], "WHO": [[24, 36]]},
  "SC3": {"HSE": [[24, 60]], "AAP": [[24, 48], [24, 60]], "CPS": [[12, 60]], "RCN": [[24, 36]], "NL": [[0, 216]], "1177": [[24, 36]]},
  "SC4": {"NHS": [[24, 60]], "AAP": [[24, 48], [24, 60]], "CPS": [[12, 60]], "RCN": [[24, 36]], "NL": [[0, 48]]},
  "SC5": {"HSE": [[12, 24], [24, 60]], "AAP": [[12, 36]], "CPS": [[12, 60]], "RCN": [[0, 24]], "NL": [[0, 48]]},
  "SC6": {"CPS": [[12, 60]], "RCN": [[0, 24]], "NL": [[0, 48]], "AEP": [[0, 216]]},
  "SC7": {"AAP": [[24, 48]], "CPS": [[12, 60]]},
  "HL1": {"NHS": [[12, 24], [24, 36]], "AAP": [[24, 36]], "RCN": [[12, 36]]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [
  {"point": "PL6", "body": "HNZ", "why": "its page is for another age (2 to 3 years)"},
  {"point": "SC3", "body": "NHS", "why": "its page is for another age (1 to 2 years)"},
];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {
  "PL6": {"HNZ": {"spans": [[24, 36]]}},
  "SC3": {"NHS": {"spans": [[12, 24]]}},
};
// Points whose agreement holds for only part of 1 to 3 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"TK4": {"from": 24, "to": 36, "words": "agreed for 2-year-olds"}, "TK5": {"from": 12, "to": 24, "words": "agreed for 1-year-olds"}, "TK7": {"from": 12, "to": 24, "words": "agreed for 1-year-olds"}, "PL10": {"from": 24, "to": 36, "words": "agreed for 2-year-olds"}, "SC1": {"from": 12, "to": 18, "words": "under 18 months"}, "SC1b": {"from": 18, "to": 24, "words": "18 months and 2 years"}, "SC2": {"from": 24, "to": 36, "words": "From age 2"}, "SC7": {"from": 24, "to": 36, "words": "agreed for 2-year-olds"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "nhs-first-words-1-2", body: "NHS", flag: "no date shown" },
  { ref: "nhs-sentences-2-3", body: "NHS", flag: "no date shown" },
  { ref: "nhs-toddler-activities", body: "NHS", flag: "no date shown" },
  { ref: "aap-language-2y", body: "AAP", flag: "copyright 2009 (from the AAP book Caring for Your Baby and Young Child): older than 10 years" },
  { ref: "aap-toddler-activity", body: "AAP", flag: "no date shown" },
  { ref: "nji-mediagebruik-babys-peuters", body: "NL", flag: "no date shown" },
  { ref: "nji-goede-schermtijd", body: "NL", flag: "no date shown" },
  { ref: "nji-vermaak-zonder-scherm", body: "NL", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed 5 and
// 6 Dec 2026; ledger: project file parenting/1-3y/owner-copies-batch2.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
