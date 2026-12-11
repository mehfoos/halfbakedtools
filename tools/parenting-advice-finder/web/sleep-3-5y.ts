// Sleep, 3–5 years (third to fifth birthday): what public health and professional bodies advise parents.
// 10 Dec 2026: FIRST PASS by Claude (Opus 5.5, high effort) under the owner's delegation of parenting review calls
// (5 Dec 2026). Independent check (Opus 5.5, separate thread, 10 Dec 2026) applied 11 Dec 2026. Round 2 (11 Dec 2026):
// the NHS night terrors page and the AAP sleep hours page added; its independent check applied the same day. Every tick was matched by program to the owner's
// copy; the exact words are in the project file parenting/3-5y/sleep-3-5y-first-pass-quotes.md. This file is
// generated: change parenting/3-5y/scripts/build_sleep.py (project files), not this file.
// Bodies: twelve (NHS, Ireland's HSE, the American Academy of Pediatrics, the Canadian Paediatric Society, Raising
// Children Network, the Netherlands Youth Institute (its "Kleuter" structure page, 4 to 6 years), the Spanish
// Paediatric Association, Sweden's 1177, Health New Zealand's book, Singapore's Health Promotion Board and the World
// Health Organization's guideline for under-fives) and KidsHealth NZ, counted by its own sentences (owner's decision,
// 10 Dec 2026 23:41 UTC: a KidsHealth sentence that repeats Raising Children Network or Health New Zealand's book,
// sharing a run of 7 or more words, doesn't count; its own wording does). Denmark and Germany have no sleep page for this age among the saved copies.
// Age rule for this band (proposed, to be recorded in ../DECISIONS.md with the band page): a page counts if its age
// range covers all of 3–5 years, starts inside it and runs to the fifth birthday or later, or lies wholly inside it;
// not if it starts before the third birthday and ends inside the band, or starts at the fifth birthday. "a to b
// years" on a page's label is read as from the a-th to the b-th birthday (Raising Children Network's "Suitable for"
// labels; WHO defines 3–4 years as 36.0 to 59.9 months). General sections of a page for all ages count for all ages.
// Safeguard for wide bands (owner's decision, 6 Dec 2026), applied as in the 1–3 years modules: SPANS, NOT_COUNTED
// and AGE_STATED, checked by the test.
// Calls (for ../DECISIONS.md): no "Bodies differ" point; W10's note gives both sides on sleeping together. F2c, SW2,
// H2 and H3 are safety-related. Singapore's "Children 3-6 Years Old" section is read as 3 to 6 years [36, 72).
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "NL" | "AEP"
  | "1177" | "HNZ" | "HPB" | "WHO" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-sleep-young-children", "nhs-night-terrors"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-sleep-2-5y", "hse-bedtime-routines-2-5y", "hse-naps", "hse-nightmares"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-brush-book-bed", "aap-nightmares-night-terrors", "aap-sleep-hours"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-healthy-sleep"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-preschooler-sleep", "rcn-screen-time-sleep", "rcn-calling-out", "rcn-bedtime-routines"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-kleuter-structuur-grenzen"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-sueno-2-5", "aep-siestas", "aep-habitos-sueno", "aep-consejos-sueno", "aep-pesadillas", "aep-sueno-normal", "aep-melatonina"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-barns-somn", "se-1177-somnbesvar"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-bedtime-habits"] },
  { code: "WHO", name: "World Health Organization", country: "International", refs: ["who-pa-sleep-under5-2019"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-sleep-3-5"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "AEP", "1177"];

export type Section = "need" | "routine" | "room" | "settle" | "fears" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/3-5y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "S1", "section": "need", "text": "Every child needs a different amount of sleep.", "says": {"HSE": ["hse-sleep-2-5y"], "CPS": ["cps-healthy-sleep"], "NL": ["nji-kleuter-structuur-grenzen"], "AEP": ["aep-habitos-sueno", "aep-sueno-normal"], "1177": ["se-1177-barns-somn"]}, "range": {"NL": "4 to 6 years"}},
  {"id": "S2", "section": "need", "text": "Most children aged 3 to 5 need about 10 to 13 hours of sleep.", "says": {"HSE": ["hse-sleep-2-5y"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-preschooler-sleep"], "NL": ["nji-kleuter-structuur-grenzen"], "AEP": ["aep-habitos-sueno", "aep-sueno-2-5"], "1177": ["se-1177-barns-somn"], "HNZ": ["healthnz-he7012"], "WHO": ["who-pa-sleep-under5-2019"], "KH": ["kidshealth-sleep-3-5"]}, "range": {"NL": "4 to 6 years"}, "detail": {"HSE": "About 11 to 12 hours a night.", "CPS": "About 10 to 13 hours a day.", "RCN": "10 to 13 hours a night.", "NL": "About 10 to 12 hours a day at 4 to 6 years.", "AEP": "10 to 12 hours for 3 to 5 years (two pages); 10 to 13 hours a day for preschool children (another).", "1177": "About 10 to 14 hours in 24 hours.", "HNZ": "10 to 13 hours every day.", "WHO": "10 to 13 hours, which may include a nap."}, "note": "The figures differ a little: 10 to 12 hours (the Spanish Paediatric Association, the Netherlands Youth Institute), 11 to 12 a night (Ireland's Health Service Executive), 10 to 14 in 24 hours (Sweden's 1177). Some bodies count night sleep only and some count the whole day, naps included."},
  {"id": "S4", "section": "need", "text": "Some children still nap at this age and some have stopped; many give up naps during these years.", "says": {"HSE": ["hse-sleep-2-5y", "hse-naps"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-preschooler-sleep"], "AEP": ["aep-sueno-2-5", "aep-sueno-normal", "aep-siestas"], "1177": ["se-1177-barns-somn"], "WHO": ["who-pa-sleep-under5-2019"], "KH": ["kidshealth-sleep-3-5"]}, "detail": {"HSE": "At age 3, a nap of up to 1 hour, but not all children need it; from 3 years, phase naps out.", "CPS": "Some days they may need a nap, other days not.", "RCN": "Some have a day nap of about an hour.", "AEP": "Naps can last until 4 or 5 years (one page) or are normal until 3 to 4 years (another); from 4 to 5 years many children stop needing one.", "1177": "Most 5-year-olds have stopped napping.", "WHO": "The day's sleep may include a nap."}},
  {"id": "S4b", "section": "need", "text": "If your child no longer naps, a quiet rest time in the day can take its place.", "says": {"HSE": ["hse-sleep-2-5y"], "CPS": ["cps-healthy-sleep"], "1177": ["se-1177-barns-somn"]}, "range": {"HSE": "at age 3"}, "detail": {"HSE": "Some quiet time reading and playing may be enough.", "CPS": "Often after lunch, as quiet time to read and relax.", "1177": "Let your child rest or sleep for a while if they still seem to need it."}},
  {"id": "S5", "section": "need", "text": "Avoid naps that are too long or too late in the day, so your child is tired at bedtime.", "says": {"NHS": ["nhs-sleep-young-children"], "AEP": ["aep-sueno-2-5", "aep-siestas"], "1177": ["se-1177-barns-somn"]}, "detail": {"1177": "A rest of 25 to 45 minutes is usually enough."}},
  {"id": "S6", "section": "need", "text": "If your child still seems to need a nap, let them have it: being overtired can make evenings and nights harder.", "says": {"CPS": ["cps-healthy-sleep"], "AEP": ["aep-pesadillas"], "1177": ["se-1177-barns-somn"]}, "detail": {"1177": "Children of this age who have slept too little are often overactive rather than sleepy."}},
  {"id": "B1", "section": "routine", "text": "Have a calm bedtime routine that follows the same steps every night.", "says": {"NHS": ["nhs-sleep-young-children", "nhs-night-terrors"], "HSE": ["hse-bedtime-routines-2-5y"], "AAP": ["aap-brush-book-bed"], "RCN": ["rcn-preschooler-sleep", "rcn-bedtime-routines"], "AEP": ["aep-sueno-2-5"], "1177": ["se-1177-barns-somn", "se-1177-somnbesvar"], "HPB": ["hpb-bedtime-habits"], "KH": ["kidshealth-sleep-3-5"]}, "range": {"AAP": "no age given"}, "detail": {"HPB": "One that can be done within an hour."}},
  {"id": "B2", "section": "routine", "text": "Keep to regular times for going to bed and getting up.", "says": {"HSE": ["hse-bedtime-routines-2-5y"], "AAP": ["aap-brush-book-bed", "aap-sleep-hours"], "RCN": ["rcn-preschooler-sleep", "rcn-bedtime-routines"], "NL": ["nji-kleuter-structuur-grenzen"], "AEP": ["aep-sueno-2-5", "aep-habitos-sueno", "aep-pesadillas", "aep-melatonina"], "HNZ": ["healthnz-he7012"], "WHO": ["who-pa-sleep-under5-2019"]}, "range": {"NL": "4 to 6 years"}, "detail": {"AAP": "Weekends included.", "RCN": "During the week and at weekends.", "AEP": "Weekends included."}, "note": "Sweden's 1177 says your child can stay up a little later now and then, or on holidays."},
  {"id": "B3", "section": "routine", "text": "Choose quiet activities before bed, not active or exciting play.", "says": {"HSE": ["hse-bedtime-routines-2-5y"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-preschooler-sleep", "rcn-bedtime-routines"], "AEP": ["aep-sueno-2-5", "aep-pesadillas"], "1177": ["se-1177-somnbesvar"], "KH": ["kidshealth-sleep-3-5"]}},
  {"id": "B4", "section": "routine", "text": "A bedtime story can be part of the routine.", "says": {"HSE": ["hse-bedtime-routines-2-5y"], "AAP": ["aap-brush-book-bed"], "RCN": ["rcn-preschooler-sleep", "rcn-bedtime-routines"], "AEP": ["aep-sueno-2-5"], "1177": ["se-1177-somnbesvar"], "KH": ["kidshealth-sleep-3-5"]}, "range": {"AAP": "no age given"}},
  {"id": "B5", "section": "routine", "text": "Set a clear limit on stories at bedtime, and stick to it.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-bedtime-routines-2-5y"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-preschooler-sleep", "rcn-bedtime-routines"], "AEP": ["aep-sueno-2-5"]}, "range": {"NHS": "no age given"}, "detail": {"NHS": "For example, read only 1 story.", "RCN": "For example, a 2 to 3 book rule, with the promise to read more during the day."}},
  {"id": "B6", "section": "routine", "text": "Take care of things like the toilet before lights out, so they aren't reasons to get up later.", "says": {"HSE": ["hse-bedtime-routines-2-5y"], "RCN": ["rcn-preschooler-sleep", "rcn-calling-out"], "KH": ["kidshealth-sleep-3-5"]}},
  {"id": "B15", "section": "routine", "text": "If your child takes a long time to fall asleep, a later bedtime for a while, then moving it earlier bit by bit, can help.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-sleep-2-5y"], "RCN": ["rcn-preschooler-sleep", "rcn-calling-out"], "HPB": ["hpb-bedtime-habits"]}, "range": {"NHS": "no age given"}, "detail": {"NHS": "Bring the wind-down forward by 5 to 10 minutes each week.", "HSE": "15 minutes earlier every few nights.", "RCN": "About 15 minutes earlier every few days."}},
  {"id": "B8a", "section": "routine", "text": "Make sure your child doesn't go to bed hungry: a supper such as cereal and milk can help.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-bedtime-routines-2-5y"], "RCN": ["rcn-calling-out"], "AEP": ["aep-sueno-2-5"], "1177": ["se-1177-somnbesvar"]}},
  {"id": "B8b", "section": "routine", "text": "Don't give your child drinks with caffeine, such as cola.", "says": {"HSE": ["hse-nightmares"], "CPS": ["cps-healthy-sleep"], "AEP": ["aep-sueno-2-5", "aep-consejos-sueno", "aep-habitos-sueno"]}, "range": {"HSE": "no age given"}, "detail": {"HSE": "Drinks with caffeine or sugar can disrupt sleep.", "CPS": "Nothing with caffeine, such as chocolate or pop.", "AEP": "Avoid caffeine and stimulating drinks."}},
  {"id": "B13", "section": "routine", "text": "Never use going to bed as a punishment.", "says": {"AEP": ["aep-sueno-2-5"], "1177": ["se-1177-somnbesvar"]}},
  {"id": "B16", "section": "routine", "text": "Brush your child's teeth as part of the bedtime routine.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-bedtime-routines-2-5y"], "AAP": ["aap-brush-book-bed"], "RCN": ["rcn-preschooler-sleep"], "1177": ["se-1177-barns-somn"], "KH": ["kidshealth-sleep-3-5"]}, "range": {"AAP": "no age given"}},
  {"id": "B14", "section": "routine", "text": "Put your child to bed before they get overtired.", "says": {"AAP": ["aap-brush-book-bed"], "1177": ["se-1177-somnbesvar"]}, "range": {"AAP": "no age given"}},
  {"id": "B7", "section": "room", "text": "Avoid screens in the run-up to bedtime.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-bedtime-routines-2-5y"], "AAP": ["aap-sleep-hours"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-preschooler-sleep", "rcn-screen-time-sleep", "rcn-calling-out"], "AEP": ["aep-sueno-2-5", "aep-habitos-sueno", "aep-consejos-sueno", "aep-melatonina"], "1177": ["se-1177-barns-somn"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-sleep-3-5"]}, "detail": {"NHS": "30 to 60 minutes before bed.", "HSE": "1 hour.", "AAP": "At least 1 hour.", "CPS": "1 hour.", "RCN": "An hour.", "AEP": "1 hour (two pages); 2 hours (another).", "1177": "At least an hour.", "HNZ": "Not last thing at night."}},
  {"id": "B7b", "section": "room", "text": "Keep screens out of the bedroom at night.", "says": {"AAP": ["aap-sleep-hours"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-screen-time-sleep"], "AEP": ["aep-habitos-sueno"], "1177": ["se-1177-barns-somn"]}},
  {"id": "B10a", "section": "room", "text": "Keep the bedroom dark or dimly lit, and quiet.", "says": {"RCN": ["rcn-preschooler-sleep"], "AEP": ["aep-sueno-2-5", "aep-habitos-sueno", "aep-consejos-sueno", "aep-melatonina"], "1177": ["se-1177-somnbesvar"], "KH": ["kidshealth-sleep-3-5"]}, "detail": {"AEP": "16 to 19 °C on one page; 19 to 22 °C on another.", "1177": "Cool, quiet and dark."}},
  {"id": "B8d", "section": "room", "text": "Dim the lights in the evening before bed.", "says": {"AAP": ["aap-sleep-hours"], "AEP": ["aep-habitos-sueno"], "1177": ["se-1177-barns-somn"]}},
  {"id": "B10b", "section": "room", "text": "If your child doesn't like the dark, a dim night light, or a light left on outside the room, is fine.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-bedtime-routines-2-5y", "hse-nightmares"], "AAP": ["aap-nightmares-night-terrors"], "RCN": ["rcn-calling-out"], "AEP": ["aep-pesadillas"], "1177": ["se-1177-somnbesvar"], "KH": ["kidshealth-sleep-3-5"]}},
  {"id": "B11", "section": "room", "text": "A favourite toy or blanket can help your child feel safe at night.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-nightmares"], "CPS": ["cps-healthy-sleep"], "AEP": ["aep-pesadillas"], "1177": ["se-1177-somnbesvar"]}, "range": {"NHS": "no age given", "HSE": "no age given"}, "note": "One American Academy of Pediatrics page says not to keep toys in children's beds, in advice on a safe bedroom that also covers babies."},
  {"id": "B12", "section": "room", "text": "Daylight and being active during the day help sleep at night.", "says": {"AAP": ["aap-sleep-hours"], "RCN": ["rcn-screen-time-sleep", "rcn-bedtime-routines"], "AEP": ["aep-habitos-sueno", "aep-consejos-sueno"], "1177": ["se-1177-barns-somn"]}, "detail": {"1177": "Moving about outdoors at least an hour every day."}},
  {"id": "W0", "section": "settle", "text": "It's common for children of this age to resist going to bed, or to get up after they've been put to bed.", "says": {"HSE": ["hse-bedtime-routines-2-5y"], "AAP": ["aap-sleep-hours"], "CPS": ["cps-healthy-sleep"], "AEP": ["aep-sueno-2-5"], "KH": ["kidshealth-sleep-3-5"]}},
  {"id": "W2", "section": "settle", "text": "Changes such as illness, a holiday or starting preschool can upset sleep for a while.", "says": {"HSE": ["hse-sleep-2-5y"], "RCN": ["rcn-calling-out"], "AEP": ["aep-sueno-2-5"], "1177": ["se-1177-somnbesvar"]}},
  {"id": "W6", "section": "settle", "text": "Be consistent in how you respond at bedtime.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-bedtime-routines-2-5y"], "RCN": ["rcn-preschooler-sleep", "rcn-calling-out"], "AEP": ["aep-sueno-2-5"], "KH": ["kidshealth-sleep-3-5"]}, "range": {"NHS": "no age given"}, "detail": {"RCN": "Routines work best when all the grown-ups who settle your child use them.", "AEP": "Everyone involved should always act in the same way."}},
  {"id": "W8", "section": "settle", "text": "If your child calls out but is safe and has what they need, you don't need to go in every time.", "says": {"RCN": ["rcn-calling-out"], "KH": ["kidshealth-sleep-3-5"]}},
  {"id": "W4", "section": "settle", "text": "If your child gets out of bed, calmly take them back, as often as it takes, with as little fuss as possible.", "says": {"NHS": ["nhs-sleep-young-children"], "HSE": ["hse-bedtime-routines-2-5y"], "RCN": ["rcn-preschooler-sleep", "rcn-calling-out"]}, "range": {"NHS": "no age given"}},
  {"id": "W7", "section": "settle", "text": "Praise or reward your child for staying in bed, for example with a sticker chart.", "says": {"HSE": ["hse-bedtime-routines-2-5y"], "RCN": ["rcn-preschooler-sleep", "rcn-calling-out"]}},
  {"id": "W9", "section": "settle", "text": "It helps if your child learns to fall asleep on their own, without you there.", "says": {"AEP": ["aep-sueno-2-5"], "1177": ["se-1177-somnbesvar"]}, "detail": {"1177": "Children used to falling asleep on their own usually find it easier to fall asleep again by themselves."}},
  {"id": "W10", "section": "settle", "text": "Whether to change how your child falls asleep is up to you: if what you do now works for your family, you don't need to change it.", "says": {"NHS": ["nhs-sleep-young-children"], "RCN": ["rcn-calling-out"], "AEP": ["aep-sueno-2-5"], "1177": ["se-1177-somnbesvar"]}, "range": {"NHS": "no age given"}, "note": "Bodies differ on sleeping together at this age: Sweden's 1177 says it works well for some children and parents; the Spanish Paediatric Association says letting your child sleep outside their own bed won't help them learn to fall asleep alone, and Ireland's Health Service Executive says not to get into bed beside your child after a nightmare."},
  {"id": "F0", "section": "fears", "text": "Nightmares are common in children.", "says": {"NHS": ["nhs-night-terrors"], "HSE": ["hse-nightmares"], "AAP": ["aap-nightmares-night-terrors"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-preschooler-sleep"], "1177": ["se-1177-somnbesvar"]}, "range": {"NHS": "no age given", "HSE": "no age given"}, "detail": {"AAP": "They tend to peak between 3 and 12 years."}},
  {"id": "F1", "section": "fears", "text": "If your child has a nightmare, comfort and reassure them.", "says": {"HSE": ["hse-nightmares"], "AAP": ["aap-nightmares-night-terrors"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-preschooler-sleep"], "AEP": ["aep-pesadillas"], "1177": ["se-1177-somnbesvar"]}, "range": {"HSE": "no age given"}},
  {"id": "F1d", "section": "fears", "text": "Tell your child that it was only a dream.", "says": {"AAP": ["aap-nightmares-night-terrors"], "RCN": ["rcn-preschooler-sleep"], "AEP": ["aep-pesadillas"], "1177": ["se-1177-somnbesvar"]}},
  {"id": "F7", "section": "fears", "text": "Drawing a nightmare, or making up a new ending for it together, can help.", "says": {"AEP": ["aep-pesadillas"], "1177": ["se-1177-somnbesvar"]}},
  {"id": "F1b", "section": "fears", "text": "You can talk about a nightmare the next day, to find out if something is worrying your child.", "says": {"HSE": ["hse-nightmares"], "AEP": ["aep-pesadillas"], "1177": ["se-1177-somnbesvar"]}, "range": {"HSE": "no age given"}, "note": "The American Academy of Pediatrics says to encourage your child to tell you about the dream when they wake."},
  {"id": "F4", "section": "fears", "text": "Avoid scary or upsetting films, programmes and stories before bed.", "says": {"HSE": ["hse-nightmares"], "RCN": ["rcn-screen-time-sleep"], "AEP": ["aep-pesadillas"]}, "range": {"HSE": "no age given"}, "detail": {"RCN": "Limit and check violent or stressful content at any time of day."}},
  {"id": "F0b", "section": "fears", "text": "Night terrors don't harm your child.", "says": {"HSE": ["hse-nightmares"], "AAP": ["aap-nightmares-night-terrors"], "RCN": ["rcn-preschooler-sleep"], "1177": ["se-1177-somnbesvar"]}, "range": {"HSE": "no age given"}},
  {"id": "F0c", "section": "fears", "text": "Most children grow out of night terrors.", "says": {"NHS": ["nhs-night-terrors"], "HSE": ["hse-nightmares"], "CPS": ["cps-healthy-sleep"], "AEP": ["aep-pesadillas"], "1177": ["se-1177-somnbesvar"]}, "range": {"NHS": "no age given", "HSE": "no age given"}},
  {"id": "F2a", "section": "fears", "text": "During a night terror, stay calmly with your child.", "says": {"NHS": ["nhs-night-terrors"], "AAP": ["aap-nightmares-night-terrors"], "RCN": ["rcn-preschooler-sleep"], "AEP": ["aep-pesadillas"], "1177": ["se-1177-somnbesvar"]}, "range": {"NHS": "no age given"}, "note": "The American Academy of Pediatrics says to restrain a child gently if they try to get out of bed; Raising Children Network and the NHS say to avoid touching them, or stopping them moving about, unless they are at risk of hurting themselves."},
  {"id": "F2c", "section": "fears", "text": "During a night terror, make sure your child can't hurt themselves.", "says": {"NHS": ["nhs-night-terrors"], "HSE": ["hse-nightmares"], "AAP": ["aap-nightmares-night-terrors"], "RCN": ["rcn-preschooler-sleep"], "AEP": ["aep-pesadillas"]}, "safety": true, "range": {"NHS": "no age given", "HSE": "no age given"}},
  {"id": "F8", "section": "fears", "text": "If night terrors come at about the same time each night, waking your child a little before that time can help.", "says": {"NHS": ["nhs-night-terrors"], "1177": ["se-1177-somnbesvar"]}, "range": {"NHS": "no age given"}, "detail": {"NHS": "15 minutes before, every night for 2 weeks.", "1177": "15 to 30 minutes before. Note the times for a week first."}},
  {"id": "F2b", "section": "fears", "text": "Don't try to wake your child during a night terror.", "says": {"NHS": ["nhs-night-terrors"], "HSE": ["hse-nightmares"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-preschooler-sleep"], "AEP": ["aep-pesadillas"], "1177": ["se-1177-somnbesvar"]}, "range": {"NHS": "no age given", "HSE": "no age given"}},
  {"id": "F3", "section": "fears", "text": "Your child usually won't remember a night terror the next day.", "says": {"NHS": ["nhs-night-terrors"], "HSE": ["hse-nightmares"], "AAP": ["aap-nightmares-night-terrors"], "RCN": ["rcn-preschooler-sleep"], "AEP": ["aep-pesadillas"], "1177": ["se-1177-somnbesvar"]}, "range": {"NHS": "no age given", "HSE": "no age given"}},
  {"id": "F5", "section": "fears", "text": "It's best not to talk to your child about a night terror the next day: it may worry them.", "says": {"HSE": ["hse-nightmares"], "AEP": ["aep-pesadillas"]}, "range": {"HSE": "no age given"}, "note": "Ireland's Health Service Executive adds that a general chat, to make sure nothing is worrying your child, may help."},
  {"id": "F6", "section": "fears", "text": "Not getting enough sleep can make night terrors more likely.", "says": {"NHS": ["nhs-night-terrors"], "HSE": ["hse-nightmares"], "AEP": ["aep-pesadillas"], "1177": ["se-1177-somnbesvar"]}, "range": {"NHS": "no age given", "HSE": "no age given"}, "detail": {"AEP": "Also irregular sleep times."}},
  {"id": "SW1", "section": "fears", "text": "If your child sleepwalks, gently lead them back to bed without waking them.", "says": {"AAP": ["aap-nightmares-night-terrors"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-preschooler-sleep"], "1177": ["se-1177-somnbesvar"]}},
  {"id": "SW2", "section": "fears", "text": "If your child sleepwalks, make the home safe: clear things they could trip on and think about stairs and outside doors.", "says": {"AAP": ["aap-nightmares-night-terrors"], "CPS": ["cps-healthy-sleep"], "1177": ["se-1177-somnbesvar"]}, "safety": true},
  {"id": "H1", "section": "help", "text": "Talk to your doctor or nurse if your child's sleep problems go on or worry you, or you are finding it hard to cope.", "says": {"NHS": ["nhs-sleep-young-children", "nhs-night-terrors"], "HSE": ["hse-bedtime-routines-2-5y", "hse-nightmares"], "AAP": ["aap-nightmares-night-terrors", "aap-sleep-hours"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-preschooler-sleep"], "1177": ["se-1177-somnbesvar"], "KH": ["kidshealth-sleep-3-5"]}, "range": {"NHS": "no age given"}, "detail": {"NHS": "Also if nightmares are frequent, or follow an upsetting or frightening event.", "HSE": "Also if nightmares are very disturbing or keep happening.", "CPS": "For example, if night terrors or sleepwalking carry on."}},
  {"id": "H2", "section": "help", "text": "Regular loud snoring, or pauses in breathing followed by gasps, can be a sign of a problem: talk to a doctor.", "says": {"CPS": ["cps-healthy-sleep"], "RCN": ["rcn-preschooler-sleep"]}, "safety": true},
  {"id": "H3", "section": "help", "text": "Don't give melatonin unless a doctor advises it.", "says": {"AEP": ["aep-melatonina"]}, "safety": true, "detail": {"AEP": "Only when a paediatrician or sleep doctor prescribes it and oversees the dose and how long it is taken."}, "note": "Raising Children Network says sleep medicines aren't usually the solution to children's sleep problems."},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "need", theme: "normal", title: "Sleep and naps", intro: "What bodies describe as usual between the third and fifth birthdays. Ages are given where a body's page is only about part of that time." },
  { id: "routine", theme: "calming", title: "Bedtime routine" },
  { id: "room", theme: "daynight", title: "Daytime, the bedroom and screens" },
  { id: "settle", theme: "calming", title: "Resisting bed and getting up" },
  { id: "fears", theme: "calming", title: "Nightmares, night terrors and sleepwalking" },
  { id: "help", theme: "help", title: "Sleep" },
];

/** This topic, for the age page (themes.ts, and the 3–5 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "sleep", title: "Sleep", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: [],
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [36, 60];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "S1": {"HSE": [[24, 60]], "CPS": [[0, 216]], "NL": [[48, 72]], "AEP": [[0, 216]], "1177": [[0, 216]]},
  "S2": {"HSE": [[36, 60]], "CPS": [[36, 60]], "RCN": [[36, 60]], "NL": [[48, 72]], "AEP": [[24, 60]], "1177": [[36, 60]], "HNZ": [[36, 60]], "WHO": [[36, 60]], "KH": [[36, 60]]},
  "S4": {"HSE": [[36, 48], [36, 60]], "CPS": [[36, 60]], "RCN": [[36, 60]], "AEP": [[0, 216], [24, 60], [48, 216]], "1177": [[36, 60]], "WHO": [[36, 60]], "KH": [[36, 60]]},
  "S4b": {"HSE": [[36, 48]], "CPS": [[36, 60]], "1177": [[36, 60]]},
  "S5": {"NHS": [[0, 60]], "AEP": [[0, 216], [24, 60]], "1177": [[36, 60]]},
  "S6": {"CPS": [[0, 216]], "AEP": [[0, 216]], "1177": [[36, 60]]},
  "B1": {"NHS": [[0, 60], null], "HSE": [[24, 60]], "AAP": [null], "RCN": [[6, 216], [36, 60]], "AEP": [[24, 60]], "1177": [[0, 216]], "HPB": [[36, 72]], "KH": [[36, 60]]},
  "B2": {"HSE": [[24, 60]], "AAP": [[0, 216], null], "RCN": [[6, 216], [36, 60]], "NL": [[48, 72]], "AEP": [[0, 216], [24, 60]], "HNZ": [[36, 60]], "WHO": [[36, 60]]},
  "B3": {"HSE": [[24, 60]], "CPS": [[0, 216]], "RCN": [[6, 216], [36, 60]], "AEP": [[0, 216], [24, 60]], "1177": [[0, 216]], "KH": [[36, 60]]},
  "B4": {"HSE": [[24, 60]], "AAP": [null], "RCN": [[6, 216], [36, 60]], "AEP": [[24, 60]], "1177": [[0, 216]], "KH": [[36, 60]]},
  "B5": {"NHS": [null], "HSE": [[24, 60]], "CPS": [[36, 60]], "RCN": [[6, 216], [36, 60]], "AEP": [[24, 60]]},
  "B6": {"HSE": [[24, 60]], "RCN": [[12, 60], [36, 60]], "KH": [[36, 60]]},
  "B15": {"NHS": [null], "HSE": [[36, 60]], "RCN": [[12, 60], [36, 60]], "HPB": [[36, 156]]},
  "B8a": {"NHS": [[0, 60]], "HSE": [[24, 60]], "RCN": [[12, 60]], "AEP": [[24, 60]], "1177": [[0, 216]]},
  "B8b": {"HSE": [null], "CPS": [[0, 216], [36, 60]], "AEP": [[0, 216], [24, 60]]},
  "B13": {"AEP": [[24, 60]], "1177": [[0, 216]]},
  "B16": {"NHS": [[0, 60]], "HSE": [[24, 60]], "AAP": [null], "RCN": [[36, 60]], "1177": [[0, 216]], "KH": [[36, 60]]},
  "B14": {"AAP": [null], "1177": [[0, 216]]},
  "B7": {"NHS": [[0, 60]], "HSE": [[24, 60]], "AAP": [[0, 216]], "CPS": [[0, 216], [36, 60]], "RCN": [[12, 60], [36, 60], [36, 216]], "AEP": [[0, 216], [24, 60]], "1177": [[0, 216]], "HNZ": [[36, 60]], "KH": [[36, 60]]},
  "B7b": {"AAP": [[0, 216]], "CPS": [[36, 60]], "RCN": [[36, 216]], "AEP": [[0, 216]], "1177": [[0, 216]]},
  "B10a": {"RCN": [[36, 60]], "AEP": [[0, 216], [24, 60]], "1177": [[0, 216]], "KH": [[36, 60]]},
  "B8d": {"AAP": [[0, 216]], "AEP": [[0, 216]], "1177": [[0, 216]]},
  "B10b": {"NHS": [[0, 60]], "HSE": [[24, 60], null], "AAP": [[12, 60]], "RCN": [[12, 60]], "AEP": [[0, 216]], "1177": [[0, 216]], "KH": [[36, 60]]},
  "B11": {"NHS": [null], "HSE": [null], "CPS": [[0, 216]], "AEP": [[0, 216]], "1177": [[0, 216]]},
  "B12": {"AAP": [[0, 216]], "RCN": [[6, 216], [36, 216]], "AEP": [[0, 216]], "1177": [[0, 216]]},
  "W0": {"HSE": [[24, 60]], "AAP": [[0, 216]], "CPS": [[36, 60]], "AEP": [[24, 60]], "KH": [[36, 60]]},
  "W2": {"HSE": [[36, 60]], "RCN": [[12, 60]], "AEP": [[24, 60]], "1177": [[0, 216]]},
  "W6": {"NHS": [null], "HSE": [[24, 60]], "RCN": [[12, 60], [36, 60]], "AEP": [[24, 60]], "KH": [[36, 60]]},
  "W8": {"RCN": [[12, 60]], "KH": [[36, 60]]},
  "W4": {"NHS": [null], "HSE": [[24, 60]], "RCN": [[12, 60], [36, 60]]},
  "W7": {"HSE": [[24, 60]], "RCN": [[12, 60], [36, 60]]},
  "W9": {"AEP": [[24, 60]], "1177": [[0, 216]]},
  "W10": {"NHS": [null], "RCN": [[12, 60]], "AEP": [[24, 60]], "1177": [[0, 216]]},
  "F0": {"NHS": [null], "HSE": [null], "AAP": [[12, 60]], "CPS": [[0, 216]], "RCN": [[36, 60]], "1177": [[0, 216]]},
  "F1": {"HSE": [null], "AAP": [[12, 60]], "CPS": [[0, 216], [36, 60]], "RCN": [[36, 60]], "AEP": [[0, 216]], "1177": [[0, 216]]},
  "F1d": {"AAP": [[12, 60]], "RCN": [[36, 60]], "AEP": [[0, 216]], "1177": [[0, 216]]},
  "F7": {"AEP": [[0, 216]], "1177": [[0, 216]]},
  "F1b": {"HSE": [null], "AEP": [[0, 216]], "1177": [[0, 216]]},
  "F4": {"HSE": [null], "RCN": [[36, 216]], "AEP": [[0, 216]]},
  "F0b": {"HSE": [null], "AAP": [[12, 60]], "RCN": [[36, 60]], "1177": [[0, 216]]},
  "F0c": {"NHS": [null], "HSE": [null], "CPS": [[0, 216]], "AEP": [[0, 216]], "1177": [[0, 216]]},
  "F2a": {"NHS": [null], "AAP": [[12, 60]], "RCN": [[36, 60]], "AEP": [[0, 216]], "1177": [[0, 216]]},
  "F2c": {"NHS": [null], "HSE": [null], "AAP": [[12, 60]], "RCN": [[36, 60]], "AEP": [[0, 216]]},
  "F8": {"NHS": [null], "1177": [[0, 216]]},
  "F2b": {"NHS": [null], "HSE": [null], "CPS": [[0, 216]], "RCN": [[36, 60]], "AEP": [[0, 216]], "1177": [[0, 216]]},
  "F3": {"NHS": [null], "HSE": [null], "AAP": [[12, 60]], "RCN": [[36, 60]], "AEP": [[0, 216]], "1177": [[0, 216]]},
  "F5": {"HSE": [null], "AEP": [[0, 216]]},
  "F6": {"NHS": [null], "HSE": [null], "AEP": [[0, 216]], "1177": [[0, 216]]},
  "SW1": {"AAP": [[12, 60]], "CPS": [[0, 216]], "RCN": [[36, 60]], "1177": [[0, 216]]},
  "SW2": {"AAP": [[12, 60]], "CPS": [[0, 216]], "1177": [[0, 216]]},
  "H1": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [[0, 216], [12, 60]], "CPS": [[0, 216]], "RCN": [[36, 60]], "1177": [[0, 216]], "KH": [[36, 60]]},
  "H2": {"CPS": [[0, 216]], "RCN": [[36, 60]]},
  "H3": {"AEP": [[0, 216]]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [
  {"point": "S4b", "body": "AEP", "why": "its page is for another age (from 4-5 years)"},
];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {
  "S4b": {"AEP": {"spans": [[48, 216]]}},
};
// Points whose agreement holds for only part of 3 to 5 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aep-sueno-2-5", body: "AEP", flag: "no date shown" },
  { ref: "aep-siestas", body: "AEP", flag: "no date shown" },
  { ref: "aep-habitos-sueno", body: "AEP", flag: "no date shown" },
  { ref: "aep-consejos-sueno", body: "AEP", flag: "no date shown" },
  { ref: "aep-pesadillas", body: "AEP", flag: "no date shown" },
  { ref: "aep-sueno-normal", body: "AEP", flag: "no date shown" },
  { ref: "aep-melatonina", body: "AEP", flag: "no date shown" },
  { ref: "nji-kleuter-structuur-grenzen", body: "NL", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 10 Dec 2026; ledger: project file parenting/3-5y/owner-copies-3-5y.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [
  { id: "nhs-night-terrors", file: "nhs_night-terrors-and-nightmares.html" },
  { id: "aap-sleep-hours", file: "aap_healthy-sleep-habits-hours.html" },
];
