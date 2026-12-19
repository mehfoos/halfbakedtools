// Sleep, 13–17 years (13th to 18th birthday): what public health and professional bodies advise parents.
// First pass, 19 Dec 2026, by Claude (Opus 5.5, high effort), under the owner's delegation of judgement calls (18 Dec
// 2026). Independent check to follow. For the 13–17 years page.
// Every tick was matched by program to the owner's copy; the exact words are in the project file
// parenting/13-18y/sleep-13-17y-first-pass-quotes.md. This file is generated: change
// parenting/13-18y/scripts/build_sleep.py and sleep_ev.py (project files), not this file.
// Scope: how much sleep and why, the later body clock, a regular rhythm (weekends, naps, daylight, activity, caffeine),
// winding down and worries, the bedroom and screens at night (kept to their effect on sleep; the screens topic covers
// screen time), busy schedules, curfews and getting home, tiredness and driving, and when to get help. Mental health is
// a signpost only (links to bodies' own pages); melatonin, therapy for insomnia and sleep disorders are not restated.
// Age rule for this band (brief, 19 Dec 2026): a page counts if its range covers all of 13–17, starts inside the band
// and runs to the 18th birthday or later, or lies wholly inside it; not if it starts before the 13th birthday and ends
// before the 18th. A page with no age counts as "no age given"; a section with its own age heading takes that heading's
// range. Safeguard for wide bands (owner's decision, 6 Dec 2026): SPANS, NOT_COUNTED and AGE_STATED, checked by the
// test.
// Calls (detail in the quotes file): the HSE's exam page repeats the NHS's sleep lines, so they count once, for the
// NHS; KidsHealth NZ's "Parenting Teens" pages (reproduced from Northland DHB's Whanau pack) count as KidsHealth NZ, by
// its own sentences; the AEP's delayed-sleep-phase page counts for its sleep-habit lines; the NJi's example rules for
// "Tieners" count (no age given); UNICEF's interview with parents is not counted. R2 (weekend wake-up times) has
// KidsHealth NZ's lie-in advice in its note (one body against, so not "Bodies differ"). X1 is safety-related.
// The mental health signpost uses the existing kind "conditions".
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "NL" | "SST"
  | "AEP" | "1177" | "UNICEF" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-exam-stress"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-depression-children-teenagers"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-teen-curfews", "aap-teen-trouble-falling-asleep", "aap-sleep-hours", "aap-teen-succeed-in-school", "aap-teen-media-smart-safe", "aap-5cs-older-teens", "aap-teen-mental-health-signs"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-screen-use-school-age"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-sleep-teens", "rcn-better-sleep-for-teens", "rcn-screen-time-sleep", "rcn-healthy-screen-time-teens", "rcn-stress-in-teens", "rcn-going-out-independently-teens", "rcn-learning-to-drive", "rcn-teen-mental-health"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-regels-mediagebruik"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-skaermbrug", "sst-tf-skaermvaner-aftenen", "sst-tf-hjernen-skaerm", "sst-tf-forstaa-hjernen"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-sueno-adolescente", "aep-salud-mental-adolescencia"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-barns-somn", "se-1177-somnbesvar", "1177-barn-och-skarmar", "1177-nar-barn-mar-psykiskt-daligt"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-eca-teen-tired"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-parenting-teens-sleep", "kidshealth-parenting-teens-parties", "kidshealth-screen-time-tips"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "SST", "AEP", "1177"];

export type Section = "normal" | "winddown" | "rhythm" | "room" | "out" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/13-18y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N1", "section": "normal", "text": "Around puberty, teenagers' body clocks shift later: they start to feel sleepy later at night and want to get up later.", "says": {"AAP": ["aap-teen-trouble-falling-asleep", "aap-sleep-hours", "aap-teen-succeed-in-school"], "RCN": ["rcn-sleep-teens"], "1177": ["se-1177-barns-somn"], "UNICEF": ["unicef-eca-teen-tired"], "KH": ["kidshealth-parenting-teens-sleep"]}, "range": {"UNICEF": "no age given"}, "detail": {"AAP": "Sleep-wake cycles shift up to two hours later at the start of puberty.", "RCN": "Very common in the early teen years."}},
  {"id": "N2", "section": "normal", "text": "Going to bed later is a natural change at this age.", "says": {"RCN": ["rcn-sleep-teens"], "UNICEF": ["unicef-eca-teen-tired"], "KH": ["kidshealth-parenting-teens-sleep"]}, "range": {"UNICEF": "no age given"}, "detail": {"RCN": "Going to bed later than you'd like isn't necessarily a sleep problem.", "UNICEF": "It isn't your teen's fault, but down to biology."}},
  {"id": "N3", "section": "normal", "text": "Many teenagers don't get as much sleep as they need.", "says": {"RCN": ["rcn-sleep-teens"], "SST": ["sst-tf-skaermvaner-aftenen"], "1177": ["se-1177-barns-somn"], "UNICEF": ["unicef-eca-teen-tired"]}, "range": {"SST": "no age given", "UNICEF": "no age given"}, "detail": {"RCN": "Later bedtimes and early starts for school mean many don't get enough during the week."}},
  {"id": "N6", "section": "normal", "text": "Your teen may need more sleep while they grow and change in puberty.", "says": {"RCN": ["rcn-sleep-teens"], "SST": ["sst-tf-forstaa-hjernen"], "1177": ["se-1177-barns-somn"]}, "range": {"SST": "no age given"}},
  {"id": "N4", "section": "normal", "text": "Enough sleep helps your teen concentrate, learn and manage their mood.", "says": {"NHS": ["nhs-exam-stress"], "AAP": ["aap-teen-trouble-falling-asleep"], "RCN": ["rcn-sleep-teens"], "SST": ["sst-tf-skaermvaner-aftenen"], "1177": ["se-1177-somnbesvar"]}, "range": {"NHS": "no age given", "AAP": "no age given", "SST": "no age given"}},
  {"id": "N5", "section": "normal", "text": "Signs that your teen isn't getting enough sleep include trouble getting up in the morning and being sleepy at school.", "says": {"AAP": ["aap-teen-trouble-falling-asleep"], "RCN": ["rcn-sleep-teens"], "1177": ["se-1177-barns-somn"], "KH": ["kidshealth-parenting-teens-sleep"]}, "range": {"AAP": "no age given"}, "detail": {"RCN": "Also trouble remembering things or concentrating.", "KH": "Also moodiness and even depression."}},
  {"id": "N7", "section": "normal", "text": "Stress and worry can make it harder for your teen to sleep.", "says": {"NHS": ["nhs-exam-stress"], "AAP": ["aap-teen-trouble-falling-asleep"], "RCN": ["rcn-stress-in-teens"], "1177": ["se-1177-somnbesvar"], "UNICEF": ["unicef-eca-teen-tired"]}, "range": {"NHS": "no age given", "AAP": "no age given", "UNICEF": "no age given"}},
  {"id": "N8", "section": "normal", "text": "Alcohol and drugs can make sleep worse.", "says": {"RCN": ["rcn-sleep-teens"], "1177": ["se-1177-somnbesvar"], "UNICEF": ["unicef-eca-teen-tired"]}, "range": {"UNICEF": "no age given"}, "detail": {"RCN": "Young people should avoid alcohol and illegal drugs completely.", "UNICEF": "Tobacco and alcohol."}},
  {"id": "X1", "section": "normal", "text": "Tiredness makes a car crash more likely for young drivers.", "says": {"RCN": ["rcn-learning-to-drive"], "UNICEF": ["unicef-eca-teen-tired"], "KH": ["kidshealth-parenting-teens-sleep"]}, "safety": true, "range": {"RCN": "15-18 years", "UNICEF": "no age given"}, "detail": {"RCN": "Driving at night, including tiredness, is a common risk factor for crashes in younger drivers.", "KH": "Teens have a high risk of crashing because of falling asleep at the wheel."}},
  {"id": "B1", "section": "winddown", "text": "Encourage your teen to wind down before bed with something calm, such as reading, quiet music or a warm bath or shower.", "says": {"NHS": ["nhs-exam-stress"], "AAP": ["aap-teen-trouble-falling-asleep"], "RCN": ["rcn-sleep-teens", "rcn-better-sleep-for-teens"], "SST": ["sst-skaermbrug"], "AEP": ["aep-sueno-adolescente"], "1177": ["se-1177-barns-somn"], "KH": ["kidshealth-parenting-teens-sleep"]}, "range": {"NHS": "no age given", "AAP": "no age given", "AEP": "no age given"}, "detail": {"NHS": "Allow half an hour or so between studying or screens and bed.", "RCN": "An hour of winding down before lights out.", "SST": "For example, getting ready for the next day, tidying their room, packing their school bag or reading."}},
  {"id": "B2", "section": "winddown", "text": "A regular bedtime routine helps your teen get ready for sleep.", "says": {"AAP": ["aap-teen-succeed-in-school"], "SST": ["sst-skaermbrug"], "KH": ["kidshealth-parenting-teens-sleep"]}, "detail": {"SST": "Make it a routine to do other things than screens before bed."}},
  {"id": "B3", "section": "winddown", "text": "Relaxation, breathing or mindfulness exercises can help your teen calm their mind before sleep.", "says": {"AAP": ["aap-teen-trouble-falling-asleep"], "RCN": ["rcn-sleep-teens"], "1177": ["se-1177-barns-somn"], "UNICEF": ["unicef-eca-teen-tired"]}, "range": {"AAP": "no age given", "UNICEF": "no age given"}},
  {"id": "W1", "section": "winddown", "text": "Writing down worrying thoughts can help your teen settle for sleep.", "says": {"RCN": ["rcn-sleep-teens"], "1177": ["se-1177-barns-somn"]}, "detail": {"RCN": "Well before bedtime, with a possible solution for each thought.", "1177": "If they lie awake going over things."}},
  {"id": "W2", "section": "winddown", "text": "Encourage your teen to talk about their worries with you or someone they trust.", "says": {"RCN": ["rcn-sleep-teens"], "SST": ["sst-tf-skaermvaner-aftenen"], "UNICEF": ["unicef-eca-teen-tired"]}, "range": {"SST": "no age given", "UNICEF": "no age given"}, "detail": {"RCN": "During the day.", "SST": "A calm evening without screens can be a time when your teen shares worries with you."}},
  {"id": "L1", "section": "winddown", "text": "Leave difficult conversations for the daytime or the next day, not late at night.", "says": {"AAP": ["aap-teen-curfews"], "1177": ["se-1177-barns-somn"], "KH": ["kidshealth-parenting-teens-parties"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "If your teen misses their curfew, say you were worried and are glad they're home safely, and talk in the morning.", "1177": "Talk calmly in the daytime about their sleep habits.", "KH": "If your teen calls you for help, the questions can wait until the next day, unless they're clearly distressed."}},
  {"id": "S1", "section": "rhythm", "text": "Most teenagers need about 8 to 10 hours of sleep a night.", "says": {"NHS": ["nhs-exam-stress"], "AAP": ["aap-teen-curfews", "aap-teen-succeed-in-school", "aap-teen-media-smart-safe"], "RCN": ["rcn-sleep-teens", "rcn-screen-time-sleep"], "SST": ["sst-tf-skaermvaner-aftenen", "sst-tf-hjernen-skaerm"], "1177": ["se-1177-barns-somn"], "UNICEF": ["unicef-eca-teen-tired"], "KH": ["kidshealth-parenting-teens-sleep"]}, "range": {"NHS": "no age given", "UNICEF": "no age given"}, "detail": {"KH": "An average of 9 hours a night."}},
  {"id": "S2", "section": "rhythm", "text": "How much sleep each teenager needs varies.", "says": {"AAP": ["aap-sleep-hours"], "RCN": ["rcn-sleep-teens"], "1177": ["se-1177-barns-somn"]}, "range": {"AAP": "no age given"}, "detail": {"RCN": "From as little as 7 hours to as much as 11.", "1177": "Some need more than 8 to 10 hours."}},
  {"id": "R1", "section": "rhythm", "text": "Encourage regular times for going to bed and getting up.", "says": {"AAP": ["aap-sleep-hours"], "RCN": ["rcn-sleep-teens", "rcn-better-sleep-for-teens"], "UNICEF": ["unicef-eca-teen-tired"], "KH": ["kidshealth-parenting-teens-sleep"]}, "range": {"AAP": "no age given", "UNICEF": "no age given"}},
  {"id": "R2", "section": "rhythm", "text": "Keep weekend wake-up times close to school-day ones, rather than catching up on sleep.", "says": {"AAP": ["aap-sleep-hours"], "RCN": ["rcn-sleep-teens", "rcn-better-sleep-for-teens"], "UNICEF": ["unicef-eca-teen-tired"]}, "range": {"AAP": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "The same waking time on weekdays and weekends.", "RCN": "Within 1 to 2 hours of each other."}, "note": "KidsHealth NZ says to let your teen sleep later in the morning at weekends, unless something important is on."},
  {"id": "R3", "section": "rhythm", "text": "You may need to set a bedtime for your teen.", "says": {"UNICEF": ["unicef-eca-teen-tired"], "KH": ["kidshealth-parenting-teens-sleep"]}, "range": {"UNICEF": "no age given"}, "detail": {"UNICEF": "Keeping to the same bedtime can be hard for teenagers on their own.", "KH": "A reasonable bedtime and wake time, kept the same through the week."}},
  {"id": "R4", "section": "rhythm", "text": "Getting up at a regular time each morning helps reset your teen's body clock.", "says": {"1177": ["se-1177-barns-somn"], "UNICEF": ["unicef-eca-teen-tired"]}, "range": {"UNICEF": "no age given"}, "detail": {"1177": "The best long-term way to get back a good rhythm.", "UNICEF": "With light as soon as possible after waking."}},
  {"id": "D1", "section": "rhythm", "text": "Daylight, especially in the morning, helps keep your teen's body clock on track.", "says": {"AAP": ["aap-teen-trouble-falling-asleep", "aap-sleep-hours"], "RCN": ["rcn-sleep-teens", "rcn-better-sleep-for-teens"], "AEP": ["aep-sueno-adolescente"], "1177": ["se-1177-barns-somn"], "UNICEF": ["unicef-eca-teen-tired"]}, "range": {"AAP": "no age given", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "D2", "section": "rhythm", "text": "Being active during the day helps your teen sleep.", "says": {"AAP": ["aap-teen-trouble-falling-asleep"], "RCN": ["rcn-better-sleep-for-teens"], "1177": ["se-1177-barns-somn"], "UNICEF": ["unicef-eca-teen-tired"], "KH": ["kidshealth-parenting-teens-sleep"]}, "range": {"AAP": "no age given", "UNICEF": "no age given"}},
  {"id": "D2x", "section": "rhythm", "text": "Avoid hard exercise close to bedtime.", "says": {"AAP": ["aap-teen-trouble-falling-asleep"], "RCN": ["rcn-sleep-teens"], "KH": ["kidshealth-parenting-teens-sleep"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "Avoid sports practice and other exercise too late in the evening.", "RCN": "In the hour before bed.", "KH": "Exercise at least 2 hours before bedtime."}},
  {"id": "D3", "section": "rhythm", "text": "Keep daytime naps short, or avoid them.", "says": {"RCN": ["rcn-sleep-teens", "rcn-better-sleep-for-teens"], "AEP": ["aep-sueno-adolescente"], "1177": ["se-1177-barns-somn"]}, "range": {"AEP": "no age given"}, "detail": {"RCN": "No more than 20 minutes, in the early afternoon, not close to bedtime."}},
  {"id": "C1", "section": "rhythm", "text": "Cut down on caffeine, for example in energy drinks, coffee and cola.", "says": {"AAP": ["aap-teen-trouble-falling-asleep"], "RCN": ["rcn-sleep-teens", "rcn-better-sleep-for-teens"], "UNICEF": ["unicef-eca-teen-tired"], "KH": ["kidshealth-parenting-teens-sleep"]}, "range": {"AAP": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "Avoid caffeine after lunchtime.", "RCN": "Especially in the late afternoon and evening (one page); for 6 hours before bedtime (another).", "KH": "Especially from energy drinks."}},
  {"id": "M1", "section": "rhythm", "text": "Have the evening meal at a reasonable time, not too close to bed.", "says": {"AAP": ["aap-teen-trouble-falling-asleep"], "RCN": ["rcn-sleep-teens"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "A few hours before bedtime.", "RCN": "Feeling hungry or too full before bed can make it harder to get to sleep."}},
  {"id": "E1", "section": "room", "text": "Using screens before bed can make it harder for your teen to fall asleep and sleep well.", "says": {"AAP": ["aap-teen-trouble-falling-asleep"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-better-sleep-for-teens", "rcn-screen-time-sleep"], "SST": ["sst-tf-skaermvaner-aftenen"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-eca-teen-tired"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "no age given", "CPS": "no age given", "SST": "no age given", "UNICEF": "no age given", "KH": "no age given"}},
  {"id": "E2", "section": "room", "text": "Encourage your teen to stop using screens well before bedtime.", "says": {"AAP": ["aap-teen-trouble-falling-asleep", "aap-sleep-hours", "aap-teen-succeed-in-school", "aap-teen-media-smart-safe"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-sleep-teens", "rcn-better-sleep-for-teens"], "NL": ["nji-regels-mediagebruik"], "SST": ["sst-skaermbrug"], "AEP": ["aep-sueno-adolescente"], "1177": ["se-1177-barns-somn", "1177-barn-och-skarmar"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"CPS": "no age given", "NL": "no age given", "AEP": "no age given", "KH": "no age given"}, "detail": {"AAP": "At least an hour.", "CPS": "At least 1 hour.", "RCN": "The hour before sleep.", "NL": "Up to 1 hour before sleep (an example rule for teenagers).", "SST": "For example, an hour; a phone setting that limits apps after a set time can help.", "AEP": "Avoid a lot of screen light at the end of the day.", "1177": "An hour (one page); 30 to 60 minutes (another)."}},
  {"id": "E3", "section": "room", "text": "Keep phones and other devices out of your teen's bedroom at night.", "says": {"AAP": ["aap-teen-trouble-falling-asleep", "aap-sleep-hours", "aap-teen-succeed-in-school", "aap-teen-media-smart-safe", "aap-5cs-older-teens"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-sleep-teens", "rcn-better-sleep-for-teens", "rcn-screen-time-sleep"], "NL": ["nji-regels-mediagebruik"], "SST": ["sst-tf-skaermvaner-aftenen"], "1177": ["se-1177-barns-somn", "1177-barn-och-skarmar"], "UNICEF": ["unicef-eca-teen-tired"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"CPS": "no age given", "NL": "no age given", "SST": "no age given", "UNICEF": "no age given", "KH": "no age given"}, "detail": {"AAP": "Charge them outside the bedroom.", "RCN": "Leave them in a family room overnight.", "NL": "Phones stay in the living room in the evening and at night (an example rule for teenagers)."}},
  {"id": "E4", "section": "room", "text": "Your teen can use an ordinary alarm clock instead of their phone.", "says": {"AAP": ["aap-teen-succeed-in-school"], "SST": ["sst-skaermbrug"], "1177": ["se-1177-barns-somn", "1177-barn-och-skarmar"]}},
  {"id": "E5", "section": "room", "text": "Turn on the phone's do-not-disturb or sleep setting at night.", "says": {"AAP": ["aap-teen-succeed-in-school"], "1177": ["1177-barn-och-skarmar"]}, "detail": {"AAP": "If the phone needs to be in their room, so notifications don't wake them."}},
  {"id": "E10", "section": "room", "text": "If your teen uses a screen in the evening, a night setting or lower brightness cuts down its blue light.", "says": {"AAP": ["aap-teen-media-smart-safe"], "SST": ["sst-tf-hjernen-skaerm"]}, "range": {"AAP": "no age given", "SST": "no age given"}},
  {"id": "E6", "section": "room", "text": "Work out the rules for screens and sleep together with your teen.", "says": {"AAP": ["aap-teen-media-smart-safe", "aap-5cs-older-teens"], "RCN": ["rcn-healthy-screen-time-teens"], "SST": ["sst-tf-skaermvaner-aftenen"]}, "range": {"AAP": "no age given", "SST": "no age given"}, "detail": {"AAP": "Help your teen plan how media won't delay or interrupt their sleep.", "SST": "Explain why the rules matter: it is the lost sleep, not the screen, that is the problem."}},
  {"id": "E7", "section": "room", "text": "Set an example with your own evening screen and sleep habits.", "says": {"AAP": ["aap-sleep-hours"], "RCN": ["rcn-sleep-teens", "rcn-healthy-screen-time-teens"], "SST": ["sst-tf-skaermvaner-aftenen"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-eca-teen-tired"]}, "range": {"AAP": "no age given", "SST": "no age given", "UNICEF": "no age given"}, "detail": {"1177": "The advice is easiest when the whole family follows it."}},
  {"id": "E12", "section": "room", "text": "Encourage your teen not to message or chat with friends late in the evening.", "says": {"RCN": ["rcn-screen-time-sleep"], "SST": ["sst-skaermbrug"]}, "detail": {"RCN": "Connect with friends during the day instead.", "SST": "Agree with your teen how late in the evening they send messages."}},
  {"id": "E8", "section": "room", "text": "A cool, dark and quiet bedroom helps sleep.", "says": {"AAP": ["aap-teen-trouble-falling-asleep", "aap-teen-succeed-in-school"], "RCN": ["rcn-sleep-teens"], "1177": ["se-1177-barns-somn"]}},
  {"id": "E9", "section": "room", "text": "Dim the lights in the evening before bed.", "says": {"AAP": ["aap-sleep-hours"], "1177": ["se-1177-barns-somn"]}, "range": {"AAP": "no age given"}},
  {"id": "B4", "section": "room", "text": "Keep the bed, or the bedroom, for sleep rather than homework and other activities.", "says": {"AAP": ["aap-teen-trouble-falling-asleep"], "AEP": ["aep-sueno-adolescente"], "UNICEF": ["unicef-eca-teen-tired"]}, "range": {"AAP": "no age given", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "A1", "section": "out", "text": "Watch that after-school activities or a part-time job don't cut into your teen's sleep.", "says": {"AAP": ["aap-teen-trouble-falling-asleep", "aap-sleep-hours"], "RCN": ["rcn-sleep-teens"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "Avoid overscheduling.", "RCN": "You might talk about rescheduling some activities."}},
  {"id": "CF1", "section": "out", "text": "Agree a time for your teen to be home.", "says": {"AAP": ["aap-teen-curfews"], "RCN": ["rcn-going-out-independently-teens"], "KH": ["kidshealth-parenting-teens-parties"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "Earlier on school nights is common, with more flexibility at weekends or for special events.", "RCN": "For example, home before dark."}},
  {"id": "CF2", "section": "out", "text": "Involve your teen in setting the rules, such as their curfew.", "says": {"AAP": ["aap-teen-curfews"], "RCN": ["rcn-going-out-independently-teens"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "Start by asking what they think a reasonable curfew is."}},
  {"id": "CF5", "section": "out", "text": "Make the consequences of coming home late clear in advance.", "says": {"AAP": ["aap-teen-curfews"], "KH": ["kidshealth-parenting-teens-parties"]}, "range": {"AAP": "no age given"}},
  {"id": "CF3", "section": "out", "text": "Ask your teen to let you know if they'll be late or their plans change.", "says": {"AAP": ["aap-teen-curfews"], "RCN": ["rcn-going-out-independently-teens"]}, "range": {"AAP": "no age given"}},
  {"id": "CF4", "section": "out", "text": "Check that your teen is home safely when they come in.", "says": {"AAP": ["aap-teen-curfews"], "KH": ["kidshealth-parenting-teens-parties"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "For example, ask them to say good night when they come in, even if it wakes you.", "KH": "Wait up to check they are in on time and are OK."}},
  {"id": "H2", "section": "help", "text": "Good sleep habits can sort out many teenage sleep problems.", "says": {"RCN": ["rcn-sleep-teens"], "AEP": ["aep-sueno-adolescente"], "UNICEF": ["unicef-eca-teen-tired"]}, "range": {"AEP": "no age given", "UNICEF": "no age given"}, "detail": {"AEP": "The usual treatment for a delayed body clock (delayed sleep phase) starts with sleep habits."}},
  {"id": "H3", "section": "help", "text": "Involve your teen in working out how to improve their sleep.", "says": {"RCN": ["rcn-sleep-teens"], "1177": ["se-1177-barns-somn"]}, "detail": {"RCN": "Ask what makes it hard to get to sleep or what keeps them awake."}},
  {"id": "H1", "section": "help", "text": "Talk to a doctor if sleep problems go on or affect your teen's daily life.", "says": {"AAP": ["aap-teen-trouble-falling-asleep", "aap-sleep-hours"], "RCN": ["rcn-sleep-teens"], "1177": ["se-1177-somnbesvar"], "UNICEF": ["unicef-eca-teen-tired"]}, "range": {"AAP": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "If your teen has trouble falling asleep.", "RCN": "A GP, school counsellor, psychologist or sleep specialist, if persistent sleep problems affect wellbeing, schoolwork, relationships or mental health.", "1177": "The school health service, a health centre or a children's clinic, for example if your child has slept badly for a long time.", "UNICEF": "If tiredness goes on after changes to sleep habits, food and mental health."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Sleep in the teenage years", intro: "What bodies describe as usual between the 13th and 18th birthdays. Ages are given where bodies agree for only part of that time." },
  { id: "winddown", theme: "calming", title: "Winding down and worries at bedtime" },
  { id: "rhythm", theme: "daynight", title: "How much sleep, and a regular rhythm" },
  { id: "room", theme: "daynight", title: "The bedroom and screens at night" },
  { id: "out", theme: "daynight", title: "Busy schedules, going out and curfews" },
  { id: "help", theme: "help", title: "Sleep" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [
  {"section": "help", "kind": "conditions", "says": {"HSE": ["hse-depression-children-teenagers"], "AAP": ["aap-teen-mental-health-signs"], "RCN": ["rcn-teen-mental-health"], "AEP": ["aep-salud-mental-adolescencia"], "1177": ["1177-nar-barn-mar-psykiskt-daligt"]}},
];

/** This topic, for the age page (themes.ts, and the 13–17 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "sleep", title: "Sleep", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [156, 216];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N1": {"AAP": [[144, 216], null], "RCN": [[144, 216]], "1177": [[156, 228]], "UNICEF": [null], "KH": [[120, 228]]},
  "N2": {"RCN": [[144, 216]], "UNICEF": [null], "KH": [[120, 228]]},
  "N3": {"RCN": [[144, 216]], "SST": [null], "1177": [[156, 228]], "UNICEF": [null]},
  "N6": {"RCN": [[144, 216]], "SST": [null], "1177": [[0, 228]]},
  "N4": {"NHS": [null], "AAP": [null], "RCN": [[144, 216]], "SST": [null], "1177": [[0, 228]]},
  "N5": {"AAP": [null], "RCN": [[144, 216]], "1177": [[156, 228]], "KH": [[120, 228]]},
  "N7": {"NHS": [null], "AAP": [null], "RCN": [[108, 216]], "1177": [[120, 228]], "UNICEF": [null]},
  "N8": {"RCN": [[144, 216]], "1177": [[120, 228]], "UNICEF": [null]},
  "X1": {"RCN": [[180, 216]], "UNICEF": [null], "KH": [[120, 228]]},
  "B1": {"NHS": [null], "AAP": [null], "RCN": [[108, 216], [144, 216]], "SST": [[60, 216]], "AEP": [null], "1177": [[156, 228]], "KH": [[120, 228]]},
  "B2": {"AAP": [[144, 216]], "SST": [[60, 216]], "KH": [[120, 228]]},
  "B3": {"AAP": [null], "RCN": [[144, 216]], "1177": [[156, 228]], "UNICEF": [null]},
  "W1": {"RCN": [[144, 216]], "1177": [[156, 228]]},
  "W2": {"RCN": [[144, 216]], "SST": [null], "UNICEF": [null]},
  "L1": {"AAP": [null], "1177": [[156, 228]], "KH": [[156, 228]]},
  "S1": {"NHS": [null], "AAP": [[144, 216], null], "RCN": [[144, 216]], "SST": [[156, 228], null], "1177": [[156, 228]], "UNICEF": [null], "KH": [[120, 228]]},
  "S2": {"AAP": [null], "RCN": [[144, 216]], "1177": [[156, 228]]},
  "R1": {"AAP": [null], "RCN": [[108, 216], [144, 216]], "UNICEF": [null], "KH": [[120, 228]]},
  "R2": {"AAP": [null], "RCN": [[108, 216], [144, 216]], "UNICEF": [null]},
  "R3": {"UNICEF": [null], "KH": [[120, 228]]},
  "R4": {"1177": [[156, 228]], "UNICEF": [null]},
  "D1": {"AAP": [null], "RCN": [[108, 216], [144, 216]], "AEP": [null], "1177": [[0, 228]], "UNICEF": [null]},
  "D2": {"AAP": [null], "RCN": [[108, 216]], "1177": [[156, 228]], "UNICEF": [null], "KH": [[120, 228]]},
  "D2x": {"AAP": [null], "RCN": [[144, 216]], "KH": [[120, 228]]},
  "D3": {"RCN": [[108, 216], [144, 216]], "AEP": [null], "1177": [[156, 228]]},
  "C1": {"AAP": [null], "RCN": [[108, 216], [144, 216]], "UNICEF": [null], "KH": [[120, 228]]},
  "M1": {"AAP": [null], "RCN": [[144, 216]]},
  "E1": {"AAP": [null], "CPS": [null], "RCN": [[36, 216], [108, 216]], "SST": [null], "1177": [[0, 228]], "UNICEF": [null], "KH": [null]},
  "E2": {"AAP": [[144, 216], null], "CPS": [null], "RCN": [[108, 216], [144, 216]], "NL": [null], "SST": [[60, 216]], "AEP": [null], "1177": [[0, 228], [156, 228]], "KH": [null]},
  "E3": {"AAP": [[144, 216], [180, 216], null], "CPS": [null], "RCN": [[36, 216], [108, 216], [144, 216]], "NL": [null], "SST": [null], "1177": [[0, 228], [156, 228]], "UNICEF": [null], "KH": [null]},
  "E4": {"AAP": [[144, 216]], "SST": [[60, 216]], "1177": [[0, 228], [156, 228]]},
  "E5": {"AAP": [[144, 216]], "1177": [[0, 228]]},
  "E10": {"AAP": [null], "SST": [null]},
  "E6": {"AAP": [[180, 216], null], "RCN": [[144, 216]], "SST": [null]},
  "E7": {"AAP": [null], "RCN": [[144, 216]], "SST": [null], "1177": [[0, 228]], "UNICEF": [null]},
  "E12": {"RCN": [[36, 216]], "SST": [[60, 216]]},
  "E8": {"AAP": [[144, 216], null], "RCN": [[144, 216]], "1177": [[156, 228]]},
  "E9": {"AAP": [null], "1177": [[0, 228]]},
  "B4": {"AAP": [null], "AEP": [null], "UNICEF": [null]},
  "A1": {"AAP": [null], "RCN": [[144, 216]]},
  "CF1": {"AAP": [null], "RCN": [[144, 216]], "KH": [[156, 228]]},
  "CF2": {"AAP": [null], "RCN": [[144, 216]]},
  "CF5": {"AAP": [null], "KH": [[156, 228]]},
  "CF3": {"AAP": [null], "RCN": [[144, 216]]},
  "CF4": {"AAP": [null], "KH": [[156, 228]]},
  "H2": {"RCN": [[144, 216]], "AEP": [null], "UNICEF": [null]},
  "H3": {"RCN": [[144, 216]], "1177": [[156, 228]]},
  "H1": {"AAP": [null], "RCN": [[144, 216]], "1177": [[0, 228]], "UNICEF": [null]},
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
  { ref: "aep-sueno-adolescente", body: "AEP", flag: "no date shown" },
  { ref: "aep-salud-mental-adolescencia", body: "AEP", flag: "no date shown" },
  { ref: "nji-regels-mediagebruik", body: "NL", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 19 Dec 2026; ledgers: project files parenting/13-18y/saved-A.tsv to saved-D.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [
  { id: "rcn-sleep-teens", file: "rcn_sleep-teens.html" },
  { id: "rcn-better-sleep-for-teens", file: "rcn_better-sleep-for-teens.html" },
  { id: "rcn-healthy-screen-time-teens", file: "rcn_healthy-screen-time-teens.html" },
  { id: "rcn-stress-in-teens", file: "rcn_stress-in-teens.html" },
  { id: "rcn-going-out-independently-teens", file: "rcn_going-out-independently-teens.html" },
  { id: "rcn-learning-to-drive", file: "rcn_learning-to-drive.html" },
  { id: "rcn-teen-mental-health", file: "rcn_teen-mental-health.html" },
  { id: "aap-teen-curfews", file: "aap_teen-curfews.html" },
  { id: "aap-teen-trouble-falling-asleep", file: "aap_teen-trouble-falling-asleep.html" },
  { id: "aap-teen-succeed-in-school", file: "aap_teen-succeed-in-school.html" },
  { id: "aap-teen-media-smart-safe", file: "aap_teen-media-smart-safe.html" },
  { id: "aap-5cs-older-teens", file: "aap_5cs-older-teens.html" },
  { id: "aap-teen-mental-health-signs", file: "aap_teen-mental-health-signs.html" },
  { id: "nhs-exam-stress", file: "nhs_exam-stress.html" },
  { id: "unicef-eca-teen-tired", file: "unicef_eca-teen-tired.html" },
  { id: "aep-sueno-adolescente", file: "aep_sueno-adolescente.html" },
  { id: "aep-salud-mental-adolescencia", file: "aep_salud-mental-adolescencia.html" },
  { id: "kidshealth-parenting-teens-sleep", file: "kidshealth_parenting-teens-sleep.html" },
  { id: "kidshealth-parenting-teens-parties", file: "kidshealth_parenting-teens-parties.html" },
  { id: "1177-nar-barn-mar-psykiskt-daligt", file: "1177_nar-barn-mar-psykiskt-daligt.html" },
  { id: "sst-tf-skaermvaner-aftenen", file: "sst_tf-skaermvaner-aftenen.html" },
  { id: "sst-tf-hjernen-skaerm", file: "sst_tf-hjernen-skaerm.html" },
  { id: "sst-tf-forstaa-hjernen", file: "sst_tf-forstaa-hjernen.html" },
  { id: "hse-depression-children-teenagers", file: "hse_depression-children-teenagers.html" },
];
