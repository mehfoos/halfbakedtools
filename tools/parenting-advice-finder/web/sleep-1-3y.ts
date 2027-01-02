// Sleep, 1–3 years (first to third birthday): what public health and professional bodies advise parents.
// 6 Dec 2026: FIRST PASS by Claude (Opus 5.5) under the owner's delegation of parenting review calls (5 Dec 2026);
// INDEPENDENT CHECK by a separate session (Opus 5.5, 6 Dec 2026; project file parenting/1-3y/sleep-1-3y-independent-
// check.md, F1–F8), applied the same day. Not on any page yet. Every tick was matched by program to the owner's copy; the
// exact words are in the project file parenting/1-3y/sleep-1-3y-first-pass-quotes.md. This file is generated: change
// parenting/1-3y/scripts/build_sleep.py (project files), not this file.
// 2 Jan 2027: edited here by hand, not by the build script: WHO added (S2, B2), and the night terror, nightmare and
// bedtime pages counted at 3-5 years counted here too where their text allows (project file
// parenting/review-fixes-4-6/evidence_1_3y.py). KidsHealth's page on toddler sleep isn't saved yet.
// Bodies: ten (NHS, Ireland's HSE, the American Academy of Pediatrics, the Canadian Paediatric Society, Raising
// Children Network, Denmark's Sundhedsstyrelsen book for 0 to 2 years, the Spanish Paediatric Association, Germany's
// National Centre for Early Prevention, Sweden's 1177 and Health New Zealand's book). No toddler sleep page was found
// for the Netherlands Youth Institute or UNICEF; Singapore counts once, from its 19 to 24 months guide (its "Better
// sleep" page is for ages 3 and up); Brazil's
// handbook has one bedtime-reading line. Safe sleep for babies (6–12 months topic) is not repeated here.
// Age (safeguard for wide bands, owner's decision of 6 Dec 2026, applied as in behaviour-1-3y.ts): each page is read
// with its own age: Raising Children Network by its "Suitable for" label; HSE 2 to 5 years or 6 months to 2 years,
// its night-waking pages from 6 months; CPS and 1177 sections headed 1 to 2 years read as up to the third birthday,
// because their next section starts at 3; Health New Zealand "one to two years inclusive" likewise; Denmark's 1 to 2
// years section to the second birthday (its book stops at 2); general sections as all ages.
// 7 Dec 2026: three more AEP pages read and counted (from 1 year; normal sleep; melatonin), saved by the owner's
// Chrome on 7 Dec; independent check (project file parenting/1-3y/saved-pages-independent-check.md) applied.
// Calls (for ../DECISIONS.md): no "Bodies differ" point. W12 (own cot or bed) is shown as agreed by the AAP, HSE and
// AEP, with 1177's view (sharing a bed can work for some families) in the note. W5, W7b and B13 hold only for
// 2-year-olds and say so. B9, C2, C3, H2 and H3 are safety-related.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "SST" | "AEP"
  | "NZFH" | "1177" | "HNZ" | "HPB"
  | "WHO" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-sleep-young-children", "nhs-night-terrors"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-sleep-2-5y", "hse-bedtime-routines-2-5y", "hse-sleep-6m-2y", "hse-sleep-through-night", "hse-back-to-sleep-6m-plus", "hse-nightmares"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-bedtime-trouble", "aap-brush-book-bed", "aap-nightmares-night-terrors"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-healthy-sleep"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-toddler-sleep", "rcn-calling-out", "rcn-cot-to-bed", "rcn-camping-out", "rcn-bedtime-routines"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-sunde-boern-2019"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-sueno-2-5", "aep-siestas", "aep-habitos-sueno", "aep-consejos-sueno", "aep-pesadillas", "aep-sueno-desde-ano", "aep-sueno-normal", "aep-melatonina"] },
  { code: "NZFH", name: "National Centre for Early Prevention", country: "Germany", refs: ["nzfh-schlaf-schwierig"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-barns-somn", "se-1177-somnbesvar"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-toddler-19-24m"] },
  { code: "WHO", name: "World Health Organization", country: "International", refs: ["who-pa-sleep-under5-2019"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-sleep-1-3"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["SST", "AEP", "NZFH", "1177"];

export type Section = "need" | "routine" | "room" | "settle" | "fears" | "bed" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project file parenting/1-3y/scripts/build_behaviour.py): one point per line.
export const POINTS: Point[] = [
  {"id": "S1", "section": "need", "text": "Every child needs a different amount of sleep.", "says": {"HSE": ["hse-sleep-2-5y", "hse-sleep-6m-2y"], "CPS": ["cps-healthy-sleep"], "SST": ["sst-sunde-boern-2019"], "AEP": ["aep-habitos-sueno", "aep-sueno-normal"], "NZFH": ["nzfh-schlaf-schwierig"], "1177": ["se-1177-barns-somn"]}, "range": {"SST": "0 to 2 years"}},
  {"id": "S2", "section": "need", "text": "Most toddlers sleep about 11 to 14 hours in 24 hours, including naps.", "says": {"CPS": ["cps-healthy-sleep"], "RCN": ["rcn-toddler-sleep"], "SST": ["sst-sunde-boern-2019"], "AEP": ["aep-sueno-2-5", "aep-habitos-sueno", "aep-sueno-normal"], "HNZ": ["healthnz-he7012"], "WHO": ["who-pa-sleep-under5-2019"], "KH": ["kidshealth-sleep-1-3"]}, "range": {"SST": "1 to 2 years"}, "detail": {"SST": "12 to 14 hours in total.", "AEP": "About 11 to 14 hours (one page); about 13 hours on average at 2 years (another)."}, "note": "Sweden's 1177 gives a wider range for 1- and 2-year-olds: 10 to 16 hours, of which about 2 hours in the day."},
  {"id": "S3", "section": "need", "text": "Most toddlers go from two naps a day to one at some point between their first and second birthdays.", "says": {"HSE": ["hse-sleep-6m-2y"], "RCN": ["rcn-toddler-sleep"], "SST": ["sst-sunde-boern-2019"], "AEP": ["aep-sueno-normal"], "1177": ["se-1177-barns-somn"], "KH": ["kidshealth-sleep-1-3"]}, "range": {"HSE": "by about 18 months to 2 years", "SST": "1 to 2 years"}, "detail": {"HSE": "By about 18 months, 1 nap of about 1 to 2 hours, usually around lunchtime.", "SST": "From about 1½ years, one nap is often enough, typically after lunch.", "AEP": "Up to 18 months, one nap in the morning and one in the afternoon.", "1177": "Many go from two naps to one at about 1½ to 2 years.", "KH": "May still need 2 naps a day at around 12 to 18 months."}},
  {"id": "S4", "section": "need", "text": "Most children still have one daytime nap through age 2; some have stopped by 3.", "says": {"HSE": ["hse-sleep-2-5y"], "RCN": ["rcn-toddler-sleep"], "AEP": ["aep-sueno-2-5", "aep-siestas", "aep-sueno-normal"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-sleep-1-3"]}, "range": {"HSE": "2 to 5 years"}, "detail": {"AEP": "The after-lunch nap usually lasts until 3 to 4 years (one page) or 4 to 5 years (another)."}},
  {"id": "S5", "section": "need", "text": "Avoid naps that are too long or too late in the day, so your child is tired at bedtime.", "says": {"HSE": ["hse-sleep-2-5y", "hse-sleep-6m-2y"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-toddler-sleep"], "AEP": ["aep-sueno-2-5", "aep-siestas", "aep-habitos-sueno", "aep-sueno-desde-ano"], "1177": ["se-1177-barns-somn"], "NHS": ["nhs-sleep-young-children"]}, "detail": {"HSE": "Avoid naps after 3.30pm."}},
  {"id": "S6", "section": "need", "text": "Daytime naps matter: a child who is overtired, or not napping enough, can sleep worse at night.", "says": {"CPS": ["cps-healthy-sleep"], "AEP": ["aep-siestas"], "1177": ["se-1177-barns-somn"]}, "range": {"1177": "1-year-olds"}, "note": "Sweden's 1177 adds that, for 1-year-olds, sleeping well in the day doesn't usually make night sleep worse."},
  {"id": "B1", "section": "routine", "text": "Have a calm bedtime routine that follows the same steps every night.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-bedtime-routines-2-5y"], "AAP": ["aap-brush-book-bed"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-bedtime-routines"], "AEP": ["aep-sueno-2-5", "aep-sueno-desde-ano"], "NZFH": ["nzfh-schlaf-schwierig"], "1177": ["se-1177-somnbesvar"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-sleep-1-3"]}, "range": {"NHS": "no age given", "HSE": "2 to 5 years", "AAP": "no age given", "HNZ": "2 to 3 years"}, "detail": {"KH": "Keep it the same even at weekends."}},
  {"id": "B2", "section": "routine", "text": "Keep to a regular bedtime.", "says": {"HSE": ["hse-bedtime-routines-2-5y", "hse-sleep-6m-2y"], "AAP": ["aap-bedtime-trouble", "aap-brush-book-bed"], "RCN": ["rcn-toddler-sleep", "rcn-bedtime-routines"], "AEP": ["aep-sueno-2-5", "aep-habitos-sueno", "aep-sueno-desde-ano", "aep-melatonina"], "HNZ": ["healthnz-he7012"], "WHO": ["who-pa-sleep-under5-2019"]}, "range": {"HNZ": "2 to 3 years"}, "detail": {"HSE": "Bed and getting up at about the same time every day.", "RCN": "Regular sleep and wake times, weekends as well as weekdays.", "AEP": "Going to bed and getting up at about the same time every day, weekends included."}},
  {"id": "B3", "section": "routine", "text": "Choose quiet activities before bed, not active or exciting play.", "says": {"HSE": ["hse-bedtime-routines-2-5y", "hse-sleep-6m-2y"], "AAP": ["aap-bedtime-trouble"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-bedtime-routines"], "SST": ["sst-sunde-boern-2019"], "AEP": ["aep-sueno-2-5", "aep-sueno-desde-ano"], "1177": ["se-1177-somnbesvar"], "KH": ["kidshealth-sleep-1-3"]}, "range": {"SST": "0 to 2 years"}},
  {"id": "B4", "section": "routine", "text": "A bedtime story can be part of the routine.", "says": {"HSE": ["hse-bedtime-routines-2-5y", "hse-sleep-6m-2y"], "AAP": ["aap-bedtime-trouble", "aap-brush-book-bed"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-bedtime-routines"], "AEP": ["aep-sueno-2-5", "aep-sueno-desde-ano"], "NZFH": ["nzfh-schlaf-schwierig"], "1177": ["se-1177-somnbesvar"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-sleep-1-3"]}, "range": {"HNZ": "2 to 3 years"}},
  {"id": "B5", "section": "routine", "text": "Set a clear limit on stories and bedtime requests, and stick to it.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-bedtime-routines-2-5y"], "RCN": ["rcn-bedtime-routines"], "AEP": ["aep-sueno-2-5"]}, "range": {"NHS": "no age given", "HSE": "2 to 5 years", "AEP": "2 to 5 years"}, "detail": {"NHS": "For example, read only 1 story, then tuck your child in and say goodnight."}},
  {"id": "B6", "section": "routine", "text": "Take care of things like a drink or the toilet before lights out, so they aren't reasons to get up later.", "says": {"HSE": ["hse-bedtime-routines-2-5y"], "AAP": ["aap-bedtime-trouble"], "RCN": ["rcn-calling-out"], "KH": ["kidshealth-sleep-1-3"]}, "range": {"HSE": "2 to 5 years"}, "detail": {"KH": "Check your child has everything they need before you leave the room."}},
  {"id": "B14", "section": "routine", "text": "Get your child to bed before they become overtired.", "says": {"AAP": ["aap-brush-book-bed"], "RCN": ["rcn-toddler-sleep"], "NZFH": ["nzfh-schlaf-schwierig"], "1177": ["se-1177-somnbesvar"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "Don't wait for yawning or eye-rubbing: that's probably too late.", "NZFH": "Respond in time to signs of tiredness such as yawning, rubbing eyes or mild irritability."}, "note": "The bodies agree on the aim but not on the signs: the American Academy of Pediatrics says yawning or eye-rubbing is probably already too late, while Raising Children Network and Germany's National Centre for Early Prevention say to act when you see such signs."},
  {"id": "B15", "section": "routine", "text": "If your child takes a long time to fall asleep, a later bedtime for a while, then moving it earlier bit by bit, can help.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-sleep-2-5y"], "RCN": ["rcn-toddler-sleep", "rcn-calling-out"]}, "range": {"NHS": "no age given", "HSE": "2 to 5 years"}, "detail": {"NHS": "Start winding down about 30 minutes before your child usually falls asleep, and bring it forward by 5 to 10 minutes each week.", "HSE": "Once they fall asleep within 30 minutes, put them to bed 15 minutes earlier every few nights.", "RCN": "15 minutes earlier every few days."}},
  {"id": "B8a", "section": "routine", "text": "Make sure your child doesn't go to bed hungry: a supper such as cereal and milk can help.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-bedtime-routines-2-5y", "hse-sleep-6m-2y", "hse-sleep-through-night"], "RCN": ["rcn-calling-out"], "AEP": ["aep-sueno-2-5", "aep-sueno-desde-ano"], "1177": ["se-1177-somnbesvar"]}, "range": {"NHS": "no age given"}},
  {"id": "B8b", "section": "routine", "text": "Avoid a heavy meal, and food or drinks with caffeine or a lot of sugar, close to bedtime.", "says": {"HSE": ["hse-sleep-6m-2y"], "CPS": ["cps-healthy-sleep"], "AEP": ["aep-sueno-2-5", "aep-consejos-sueno", "aep-sueno-desde-ano"], "NZFH": ["nzfh-schlaf-schwierig"]}, "range": {"HSE": "6 months to 2 years"}, "detail": {"HSE": "No large meal or sugary snacks or drinks just before bedtime.", "CPS": "Nothing with caffeine, such as chocolate or pop.", "AEP": "No heavy meals or caffeine before sleep; no very sweet or stimulating drinks in the afternoon.", "NZFH": "The evening meal should be easy to digest."}},
  {"id": "B9", "section": "routine", "text": "Don't leave your child in bed with a bottle of milk: it can cause tooth decay, and it is a choking risk.", "says": {"HSE": ["hse-sleep-through-night"], "RCN": ["rcn-toddler-sleep"]}, "safety": true, "detail": {"HSE": "A bottle left in the cot or bed for the night could be a choking risk.", "RCN": "Taking a bottle of milk to bed can cause tooth decay; finish milk at least 30 minutes before bed."}},
  {"id": "B7", "section": "room", "text": "Turn off screens about an hour before bed.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-bedtime-routines-2-5y", "hse-sleep-6m-2y"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-toddler-sleep", "rcn-calling-out"], "AEP": ["aep-sueno-2-5", "aep-habitos-sueno", "aep-consejos-sueno", "aep-melatonina"], "1177": ["se-1177-barns-somn"], "HPB": ["hpb-toddler-19-24m"], "KH": ["kidshealth-sleep-1-3"]}, "range": {"NHS": "no age given", "HPB": "19 to 24 months"}, "detail": {"NHS": "No laptops, tablets or phones in the 30 to 60 minutes before bed.", "AEP": "One page says 1 hour; another says 2 hours, and no screens from dusk."}},
  {"id": "B7b", "section": "room", "text": "Keep screens out of the bedroom at night.", "says": {"AEP": ["aep-habitos-sueno"], "1177": ["se-1177-barns-somn"]}},
  {"id": "B10a", "section": "room", "text": "Keep the bedroom dark, quiet and comfortable.", "says": {"HSE": ["hse-sleep-through-night"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-toddler-sleep"], "AEP": ["aep-sueno-2-5", "aep-habitos-sueno", "aep-consejos-sueno", "aep-sueno-desde-ano", "aep-melatonina"], "NZFH": ["nzfh-schlaf-schwierig"], "1177": ["se-1177-somnbesvar"], "KH": ["kidshealth-sleep-1-3"]}, "detail": {"AEP": "16 to 19 °C on one page; 19 to 22 °C on another."}},
  {"id": "B10b", "section": "room", "text": "If your child doesn't like the dark, a dim night light, or a light left on outside the room, is fine.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-bedtime-routines-2-5y", "hse-sleep-6m-2y"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-calling-out"], "1177": ["se-1177-somnbesvar"], "AEP": ["aep-pesadillas"]}, "range": {"NHS": "no age given"}},
  {"id": "B11", "section": "room", "text": "A favourite toy or blanket can help your child settle.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-sleep-6m-2y"], "AAP": ["aap-bedtime-trouble"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-cot-to-bed"], "AEP": ["aep-sueno-desde-ano"], "1177": ["se-1177-somnbesvar"]}, "range": {"NHS": "no age given", "HSE": "6 months to 2 years"}, "detail": {"AAP": "Make sure it is safe, with no choking hazards like buttons or loose ribbons."}},
  {"id": "B12", "section": "room", "text": "Daylight and being active during the day help sleep at night.", "says": {"RCN": ["rcn-bedtime-routines"], "SST": ["sst-sunde-boern-2019"], "AEP": ["aep-habitos-sueno", "aep-consejos-sueno"], "NZFH": ["nzfh-schlaf-schwierig"], "1177": ["se-1177-barns-somn"]}, "range": {"SST": "0 to 2 years"}, "detail": {"1177": "Moving about outdoors at least an hour every day."}},
  {"id": "W1", "section": "settle", "text": "Waking briefly in the night is normal.", "says": {"HSE": ["hse-back-to-sleep-6m-plus"], "RCN": ["rcn-toddler-sleep"], "AEP": ["aep-sueno-2-5", "aep-sueno-normal"]}},
  {"id": "W2", "section": "settle", "text": "Changes such as illness, a holiday, starting childcare or a new baby can upset sleep for a while.", "says": {"HSE": ["hse-sleep-2-5y"], "RCN": ["rcn-calling-out"], "AEP": ["aep-sueno-2-5"], "NZFH": ["nzfh-schlaf-schwierig"], "1177": ["se-1177-barns-somn", "se-1177-somnbesvar"]}, "range": {"HSE": "2 to 5 years", "AEP": "2 to 5 years"}},
  {"id": "W9", "section": "settle", "text": "Children who learn to fall asleep on their own usually find it easier to settle again when they wake in the night.", "says": {"HSE": ["hse-sleep-6m-2y", "hse-sleep-through-night"], "AAP": ["aap-bedtime-trouble"], "RCN": ["rcn-toddler-sleep"], "AEP": ["aep-sueno-2-5", "aep-sueno-desde-ano"], "NZFH": ["nzfh-schlaf-schwierig"], "1177": ["se-1177-somnbesvar"]}, "detail": {"HSE": "Put them to bed drowsy but awake, so they wake up where they went to sleep."}},
  {"id": "W10", "section": "settle", "text": "Whether to change how your child falls asleep is up to you: if what you do now works for your family, you don't need to change it.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-sleep-through-night", "hse-back-to-sleep-6m-plus"], "RCN": ["rcn-calling-out"], "AEP": ["aep-sueno-2-5"], "1177": ["se-1177-somnbesvar"]}, "range": {"NHS": "no age given", "AEP": "2 to 5 years"}},
  {"id": "W11", "section": "settle", "text": "To help your child fall asleep without you, you can sit by the bed until they sleep, then move a little further away every few nights until you are out of the room.", "says": {"HSE": ["hse-back-to-sleep-6m-plus"], "RCN": ["rcn-camping-out"], "AEP": ["aep-sueno-desde-ano"]}, "detail": {"HSE": "Sit farther away every 3 to 4 nights; it may take a few weeks.", "RCN": "It could take 1 to 3 weeks.", "AEP": "Said for night wakings: calm your child from a little further from the bed each time, until you no longer need to go in."}},
  {"id": "W12", "section": "settle", "text": "Put your child to sleep in their own cot or bed.", "says": {"HSE": ["hse-sleep-through-night", "hse-back-to-sleep-6m-plus"], "AAP": ["aap-bedtime-trouble"], "AEP": ["aep-sueno-2-5", "aep-habitos-sueno"]}, "note": "Sweden's 1177 says that for some children and parents sleeping together works well, and that you don't need to change anything if you sleep well together."},
  {"id": "W3", "section": "settle", "text": "If your child wakes in the night, keep it calm, dark and dull, and don't play.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-back-to-sleep-6m-plus"], "SST": ["sst-sunde-boern-2019"], "AEP": ["aep-sueno-2-5", "aep-sueno-desde-ano"], "KH": ["kidshealth-sleep-1-3"]}, "range": {"NHS": "no age given", "SST": "1 to 2 years"}},
  {"id": "W4", "section": "settle", "text": "If your child gets out of bed, calmly take them back, as often as it takes, with as little fuss as possible.", "says": {"NHS": ["nhs-sleep-young-children"], "RCN": ["rcn-toddler-sleep", "rcn-calling-out"], "HNZ": ["healthnz-he7012"]}, "range": {"NHS": "no age given", "HNZ": "2 to 3 years"}},
  {"id": "W8", "section": "settle", "text": "If your child calls out but is safe, well and has everything they need, you don't need to go in.", "says": {"AAP": ["aap-bedtime-trouble"], "RCN": ["rcn-calling-out"]}, "detail": {"RCN": "Call back briefly to reassure them that you're close."}},
  {"id": "W6", "section": "settle", "text": "Be consistent in how you respond at bedtime and in the night.", "says": {"HSE": ["hse-bedtime-routines-2-5y", "hse-back-to-sleep-6m-plus"], "RCN": ["rcn-calling-out"], "AEP": ["aep-sueno-2-5"], "NZFH": ["nzfh-schlaf-schwierig"], "NHS": ["nhs-sleep-young-children"]}, "range": {"AEP": "2 to 5 years", "NHS": "no age given"}, "detail": {"RCN": "Routines work best when all the grown-ups who settle your child use them.", "AEP": "Everyone involved should always act in the same way."}},
  {"id": "W5", "section": "settle", "text": "Stay calm, and don't get angry or shout (agreed for 2-year-olds).", "says": {"AAP": ["aap-bedtime-trouble"], "AEP": ["aep-sueno-2-5"], "HNZ": ["healthnz-he7012"]}, "range": {"AEP": "2 to 5 years", "HNZ": "2 to 3 years"}},
  {"id": "W7", "section": "settle", "text": "Praise your child in the morning for staying in bed.", "says": {"HSE": ["hse-back-to-sleep-6m-plus"], "RCN": ["rcn-toddler-sleep", "rcn-calling-out"], "HNZ": ["healthnz-he7012"]}, "range": {"HNZ": "2 to 3 years"}},
  {"id": "W7b", "section": "settle", "text": "A reward chart can help (agreed for 2-year-olds).", "says": {"HSE": ["hse-bedtime-routines-2-5y"], "RCN": ["rcn-toddler-sleep"]}, "range": {"HSE": "2 to 5 years"}},
  {"id": "B13", "section": "settle", "text": "Never use going to bed as a punishment (agreed for 2-year-olds).", "says": {"AEP": ["aep-sueno-2-5"], "1177": ["se-1177-somnbesvar"]}, "range": {"AEP": "2 to 5 years"}},
  {"id": "F1", "section": "fears", "text": "If your child has a nightmare, comfort and reassure them.", "says": {"AAP": ["aap-nightmares-night-terrors"], "CPS": ["cps-healthy-sleep"], "1177": ["se-1177-somnbesvar"], "HSE": ["hse-nightmares"], "AEP": ["aep-pesadillas"]}, "range": {"HSE": "no age given"}},
  {"id": "F2", "section": "fears", "text": "During a night terror, stay calm and make sure your child can't hurt themselves.", "says": {"AAP": ["aap-nightmares-night-terrors"], "RCN": ["rcn-toddler-sleep"], "AEP": ["aep-pesadillas"], "1177": ["se-1177-somnbesvar"], "HSE": ["hse-nightmares"], "NHS": ["nhs-night-terrors"]}, "note": "The American Academy of Pediatrics says to restrain a child gently if they try to get out of bed; Raising Children Network says to avoid touching them unless they are at risk of hurting themselves. The NHS says night terrors are most common between the ages of 3 and 8.", "range": {"HSE": "no age given", "NHS": "no age given"}},
  {"id": "F2b", "section": "fears", "text": "Don't try to wake your child during a night terror.", "says": {"RCN": ["rcn-toddler-sleep"], "AEP": ["aep-pesadillas"], "1177": ["se-1177-somnbesvar"], "HSE": ["hse-nightmares"], "NHS": ["nhs-night-terrors"], "CPS": ["cps-healthy-sleep"]}, "range": {"HSE": "no age given", "NHS": "no age given"}},
  {"id": "F3", "section": "fears", "text": "Your child usually won't remember a night terror the next day.", "says": {"AAP": ["aap-nightmares-night-terrors"], "RCN": ["rcn-toddler-sleep"], "AEP": ["aep-pesadillas"], "1177": ["se-1177-somnbesvar"], "HSE": ["hse-nightmares"], "NHS": ["nhs-night-terrors"]}, "range": {"HSE": "no age given", "NHS": "no age given"}},
  {"id": "C2", "section": "bed", "text": "Keep pillows out of the bed until your child is 2: they are a suffocation risk.", "says": {"RCN": ["rcn-cot-to-bed"]}, "safety": true},
  {"id": "C3", "section": "bed", "text": "When your child moves to a bed, put it away from walls and check for gaps they could get stuck in.", "says": {"RCN": ["rcn-cot-to-bed"]}, "safety": true},
  {"id": "H1", "section": "help", "text": "Talk to your health visitor, nurse or doctor if sleep problems go on, or you are finding it hard to cope.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-bedtime-routines-2-5y"], "AAP": ["aap-nightmares-night-terrors"], "RCN": ["rcn-toddler-sleep"], "NZFH": ["nzfh-schlaf-schwierig"], "1177": ["se-1177-somnbesvar"], "HNZ": ["healthnz-he7012"], "CPS": ["cps-healthy-sleep"], "KH": ["kidshealth-sleep-1-3"]}, "range": {"NHS": "no age given", "HSE": "2 to 5 years", "HNZ": "2 to 3 years"}},
  {"id": "H2", "section": "help", "text": "Regular loud snoring, or pauses in breathing followed by gasps, can be a sign of a problem: talk to a doctor.", "says": {"CPS": ["cps-healthy-sleep"]}, "safety": true},
  {"id": "H3", "section": "help", "text": "Don't give melatonin unless a doctor advises it.", "says": {"HSE": ["hse-sleep-6m-2y"], "AEP": ["aep-melatonina"]}, "safety": true, "range": {"HSE": "6 months to 2 years"}, "detail": {"AEP": "Only when a paediatrician or sleep doctor prescribes it and oversees the dose and how long it is taken."}, "note": "Raising Children Network says sleep medicines aren't usually the solution to children's sleep problems."},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "need", theme: "normal", title: "Sleep and naps", intro: "What bodies describe as usual between the first and third birthdays. Ages are given where a body's page is only about part of that time." },
  { id: "routine", theme: "calming", title: "Bedtime routine" },
  { id: "room", theme: "daynight", title: "Daytime, the bedroom and screens" },
  { id: "settle", theme: "calming", title: "Settling and waking in the night" },
  { id: "fears", theme: "calming", title: "Nightmares and night terrors" },
  { id: "bed", theme: "safesleep", title: "Moving to a bed" },
  { id: "help", theme: "help", title: "Sleep" },
];

/** This topic, for the age page (themes.ts, and the 1–3 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "sleep", title: "Sleep", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: [],
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [12, 36];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "S1": {"HSE": [[6, 24], [24, 60]], "CPS": [[0, 216]], "SST": [[0, 24]], "AEP": [[0, 216]], "NZFH": [[0, 36]], "1177": [[0, 216]]},
  "S2": {"CPS": [[12, 36]], "RCN": [[12, 36]], "SST": [[12, 24]], "AEP": [[0, 216], [24, 60]], "HNZ": [[12, 36]], "WHO": [[12, 36]], "KH": [[12, 36]]},
  "S3": {"HSE": [[18, 24]], "RCN": [[12, 36]], "SST": [[12, 24]], "AEP": [[0, 216]], "1177": [[12, 36]], "KH": [[12, 36]]},
  "S4": {"HSE": [[24, 60]], "RCN": [[12, 36]], "AEP": [[0, 216], [12, 48], [24, 60]], "HNZ": [[12, 36]], "KH": [[12, 36]]},
  "S5": {"HSE": [[6, 24], [24, 60]], "CPS": [[12, 36]], "RCN": [[12, 36]], "AEP": [[0, 216], [12, 216], [24, 60]], "1177": [[12, 36]], "NHS": [[12, 60]]},
  "S6": {"CPS": [[0, 216]], "AEP": [[12, 48]], "1177": [[12, 24]]},
  "B1": {"NHS": [null], "HSE": [[24, 60]], "AAP": [null], "CPS": [[12, 36]], "RCN": [[6, 60]], "AEP": [[12, 216], [24, 60]], "NZFH": [[0, 36]], "1177": [[0, 216]], "HNZ": [[24, 36]], "KH": [[12, 36]]},
  "B2": {"HSE": [[6, 24], [24, 60]], "AAP": [[12, 36], null], "RCN": [[6, 60], [12, 36]], "AEP": [[0, 216], [12, 216], [24, 60]], "HNZ": [[24, 36]], "WHO": [[12, 36]]},
  "B3": {"HSE": [[6, 24], [24, 60]], "AAP": [[12, 36]], "CPS": [[12, 36]], "RCN": [[6, 60]], "SST": [[0, 24]], "AEP": [[12, 216], [24, 60]], "1177": [[0, 216]], "KH": [[12, 36]]},
  "B4": {"HSE": [[6, 24], [24, 60]], "AAP": [[12, 36], null], "CPS": [[12, 36]], "RCN": [[6, 60]], "AEP": [[12, 216], [24, 60]], "NZFH": [[0, 36]], "1177": [[0, 216]], "HNZ": [[24, 36]], "KH": [[12, 36]]},
  "B5": {"NHS": [null], "HSE": [[24, 60]], "RCN": [[6, 60]], "AEP": [[24, 60]]},
  "B6": {"HSE": [[24, 60]], "AAP": [[12, 36]], "RCN": [[12, 60]], "KH": [[12, 36]]},
  "B14": {"AAP": [null], "RCN": [[12, 36]], "NZFH": [[0, 36]], "1177": [[0, 216]]},
  "B15": {"NHS": [null], "HSE": [[24, 60]], "RCN": [[12, 36], [12, 60]]},
  "B8a": {"NHS": [null], "HSE": [[6, 24], [6, 72], [24, 60]], "RCN": [[12, 60]], "AEP": [[12, 216], [24, 60]], "1177": [[0, 216]]},
  "B8b": {"HSE": [[6, 24]], "CPS": [[0, 216]], "AEP": [[0, 216], [12, 216], [24, 60]], "NZFH": [[0, 36]]},
  "B9": {"HSE": [[6, 72]], "RCN": [[12, 36]]},
  "B7": {"NHS": [null], "HSE": [[6, 24], [24, 60]], "CPS": [[0, 216]], "RCN": [[12, 36], [12, 60]], "AEP": [[0, 216], [24, 60]], "1177": [[0, 216]], "HPB": [[19, 24]], "KH": [[12, 36]]},
  "B7b": {"AEP": [[0, 216]], "1177": [[0, 216]]},
  "B10a": {"HSE": [[6, 72]], "CPS": [[12, 36]], "RCN": [[12, 36]], "AEP": [[0, 216], [12, 216], [24, 60]], "NZFH": [[0, 36]], "1177": [[0, 216]], "KH": [[12, 36]]},
  "B10b": {"NHS": [null], "HSE": [[6, 24], [24, 60]], "CPS": [[0, 216]], "RCN": [[12, 60]], "1177": [[0, 216]], "AEP": [[12, 216]]},
  "B11": {"NHS": [null], "HSE": [[6, 24]], "AAP": [[12, 36]], "CPS": [[12, 36]], "RCN": [[12, 36]], "AEP": [[12, 216]], "1177": [[0, 216]]},
  "B12": {"RCN": [[6, 60]], "SST": [[0, 24]], "AEP": [[0, 216]], "NZFH": [[0, 36]], "1177": [[0, 216]]},
  "W1": {"HSE": [[6, 72]], "RCN": [[12, 36]], "AEP": [[0, 216], [24, 60]]},
  "W2": {"HSE": [[24, 60]], "RCN": [[12, 60]], "AEP": [[24, 60]], "NZFH": [[0, 36]], "1177": [[0, 216], [12, 36]]},
  "W9": {"HSE": [[6, 24], [6, 72]], "AAP": [[12, 36]], "RCN": [[12, 36]], "AEP": [[12, 216], [24, 60]], "NZFH": [[0, 36]], "1177": [[0, 216]]},
  "W10": {"NHS": [null], "HSE": [[6, 72]], "RCN": [[12, 60]], "AEP": [[24, 60]], "1177": [[0, 216]]},
  "W11": {"HSE": [[6, 72]], "RCN": [[6, 216]], "AEP": [[12, 216]]},
  "W12": {"HSE": [[6, 72]], "AAP": [[12, 36]], "AEP": [[0, 216], [24, 60]]},
  "W3": {"NHS": [null], "HSE": [[6, 72]], "SST": [[12, 24]], "AEP": [[12, 216], [24, 60]], "KH": [[12, 36]]},
  "W4": {"NHS": [null], "RCN": [[12, 36], [12, 60]], "HNZ": [[24, 36]]},
  "W8": {"AAP": [[12, 36]], "RCN": [[12, 60]]},
  "W6": {"HSE": [[6, 72], [24, 60]], "RCN": [[12, 60]], "AEP": [[24, 60]], "NZFH": [[0, 36]], "NHS": [null]},
  "W5": {"AAP": [[12, 36]], "AEP": [[24, 60]], "HNZ": [[24, 36]]},
  "W7": {"HSE": [[6, 72]], "RCN": [[12, 36], [12, 60]], "HNZ": [[24, 36]]},
  "W7b": {"HSE": [[24, 60]], "RCN": [[12, 36]]},
  "B13": {"AEP": [[24, 60]], "1177": [[0, 216]]},
  "F1": {"AAP": [[12, 60]], "CPS": [[0, 216]], "1177": [[0, 216]], "HSE": [null], "AEP": [[12, 216]]},
  "F2": {"AAP": [[12, 60]], "RCN": [[12, 36]], "AEP": [[0, 216]], "1177": [[0, 216]], "HSE": [null], "NHS": [null]},
  "F2b": {"RCN": [[12, 36]], "AEP": [[0, 216]], "1177": [[0, 216]], "HSE": [null], "NHS": [null], "CPS": [[12, 216]]},
  "F3": {"AAP": [[12, 60]], "RCN": [[12, 36]], "AEP": [[0, 216]], "1177": [[0, 216]], "HSE": [null], "NHS": [null]},
  "C2": {"RCN": [[12, 36]]},
  "C3": {"RCN": [[12, 36]]},
  "H1": {"NHS": [null], "HSE": [[24, 60]], "AAP": [[12, 60]], "RCN": [[12, 36]], "NZFH": [[0, 36]], "1177": [[0, 216]], "HNZ": [[24, 36]], "CPS": [[12, 216]], "KH": [[12, 36]]},
  "H2": {"CPS": [[0, 216]]},
  "H3": {"HSE": [[6, 24]], "AEP": [[0, 216]]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [
  {"point": "S2", "body": "HSE", "why": "its page is for another age (2 to 5 years)"},
  {"point": "B1", "body": "SST", "why": "its page is for another age (1 to 2 years)"},
  {"point": "B3", "body": "HNZ", "why": "its page is for another age (2 to 3 years)"},
  {"point": "W2", "body": "SST", "why": "its page is for another age (0 to 2 years)"},
  {"point": "H1", "body": "SST", "why": "its page is for another age (1 to 2 years)"},
];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {
  "S2": {"HSE": {"spans": [[24, 60]]}},
  "B1": {"SST": {"spans": [[12, 24]]}},
  "B3": {"HNZ": {"spans": [[24, 36]]}},
  "W2": {"SST": {"spans": [[0, 24]]}},
  "H1": {"SST": {"spans": [[12, 24]]}},
};
// Points whose agreement holds for only part of 1 to 3 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"W5": {"from": 24, "to": 36, "words": "agreed for 2-year-olds"}, "W7b": {"from": 24, "to": 36, "words": "agreed for 2-year-olds"}, "B13": {"from": 24, "to": 36, "words": "agreed for 2-year-olds"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aep-sueno-2-5", body: "AEP", flag: "no date shown" },
  { ref: "aep-siestas", body: "AEP", flag: "no date shown" },
  { ref: "aep-habitos-sueno", body: "AEP", flag: "no date shown" },
  { ref: "aep-consejos-sueno", body: "AEP", flag: "no date shown" },
  { ref: "aep-pesadillas", body: "AEP", flag: "no date shown" },
  { ref: "aep-sueno-desde-ano", body: "AEP", flag: "no date shown" },
  { ref: "aep-sueno-normal", body: "AEP", flag: "no date shown" },
  { ref: "aep-melatonina", body: "AEP", flag: "no date shown" },
  { ref: "nzfh-schlaf-schwierig", body: "NZFH", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed 5 and
// 6 Dec 2026; ledger: project file parenting/1-3y/owner-copies-batch2.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
