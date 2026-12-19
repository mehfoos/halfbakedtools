// Being active, 13–17 years (13th to 18th birthday): what public health and professional bodies advise parents.
// First pass, 19 Dec 2026, by Claude (Opus 5.5, high effort), under the owner's delegation of judgement calls (18 Dec
// 2026). Independent check to follow. Every tick was matched by program to the owner's copy; the exact words are in
// the project file parenting/13-18y/active-13-17y-first-pass-quotes.md. This file is generated: change
// parenting/13-18y/scripts/build_active.py and active_ev.py (project files), not this file.
// Scope: how much activity (the bodies' own amounts and ages), moderate and vigorous activity, muscle and bone
// strengthening, sitting less and screens' pull on time to move, helping teens stay active, sport (not about winning,
// late developers, not overloading the week), exercising safely, and medical advice with a health condition or
// disability. Screen time limits are the screens topic, exercise near bedtime the sleep topic, helmets and road safety
// the safety topic; nutrition, weight, eating disorders and mental health are links only. Sections use the themes
// normal, moving (shown as "Being active" on this page) and help.
// Age rule for this band (brief, 19 Dec 2026): a page counts if its range covers all of 13–17 years, starts inside the
// band and runs to the 18th birthday or later, or lies wholly inside it; not if it starts before 13 and ends before 18.
// A page with no age, or with only words like "teen" or "adolescent", counts as "no age given"; a section with its own
// age heading takes that heading's range. Every page used here covers the whole band, so no point states an age.
// Safeguard for wide bands (owner's decision, 6 Dec 2026): SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Bodies: the NHS, Ireland's HSE, the American Academy of Pediatrics, the Canadian Paediatric Society, Raising Children
// Network, the Netherlands Youth Institute, the Danish Health Authority, Sweden's 1177, Singapore's HPB, UNICEF,
// KidsHealth NZ (its own sentences only; its "Parenting Teens" pages are reproduced from Northland DHB's Whānau pack)
// and the World Health Organization's 2020 guideline (5 to 17 years; WHO counts only by its formal guideline).
// Calls (for ../DECISIONS.md; detail in the quotes file): the AAP's early and late bloomer page (one AAP paediatrician,
// 2016, flagged as older than 10 years) counts as AAP advice; SF5 (coaches who understand puberty) rests on it alone,
// as a safety point. ST1 (3 days a week) has the NHS's "every week" in its note. The HSE's exam lines repeat the NHS's
// and count once. ST3, SF2 to SF5 and HL1 are safety-related. No "Bodies differ" point.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "NL" | "SST"
  | "1177" | "HPB" | "UNICEF" | "KH" | "WHO";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-physical-activity-5-18", "nhs-healthy-weight-children", "nhs-exam-stress"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-physical-activity"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-early-late-bloomer-sports", "aap-teen-media-smart-safe", "aap-teen-trouble-falling-asleep", "aap-unhealthy-video-gaming", "aap-sleep-hours"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-physical-activity-adolescent", "cps-physical-activity-children-youth", "cps-ready-for-sports", "cps-screen-use-school-age"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-physical-activity-teens", "rcn-healthy-screen-time-teens", "rcn-going-out-independently-teens", "rcn-stress-in-teens", "rcn-teen-mental-health", "rcn-better-sleep-for-teens", "rcn-sleep-teens"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-goede-schermtijd"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-fysisk-aktivitet-5-17", "sst-skaermbrug", "sst-tf-god-skaermtid"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-rora-pa-sig", "1177-barn-och-skarmar"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-14-ways-mental-wellbeing"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-safe-online", "unicef-eca-teen-tired"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-screen-time-tips", "kidshealth-parenting-teens-role-model", "kidshealth-parenting-teens-sleep", "kidshealth-adolescent-brain-development"] },
  { code: "WHO", name: "World Health Organization", country: "International", refs: ["who-pa-sedentary-2020"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "SST", "1177"];

export type Section = "normal" | "much" | "strength" | "sitting" | "encourage" | "sport" | "safe" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/13-18y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N2", "section": "normal", "text": "Being active keeps your teen's body healthy and fit.", "says": {"HSE": ["hse-physical-activity"], "CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-physical-activity-teens", "rcn-teen-mental-health"], "SST": ["sst-fysisk-aktivitet-5-17"], "1177": ["se-1177-rora-pa-sig"], "KH": ["kidshealth-screen-time-tips"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"HSE": "no age given", "CPS": "no age given"}, "detail": {"HSE": "It builds strong muscles and bones and keeps the heart healthy.", "RCN": "It improves heart and lung health and fitness, and builds strong muscles and bones.", "1177": "Fitness improves, and bones and muscles get stronger.", "WHO": "Better fitness and bone health."}},
  {"id": "N4", "section": "normal", "text": "Being active can lift your teen's mood and help them cope with stress.", "says": {"NHS": ["nhs-exam-stress"], "HSE": ["hse-physical-activity"], "CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-physical-activity-teens", "rcn-stress-in-teens"], "SST": ["sst-fysisk-aktivitet-5-17"], "1177": ["se-1177-rora-pa-sig"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"NHS": "no age given", "HSE": "no age given", "CPS": "no age given"}, "detail": {"NHS": "Exercise can clear the mind and relieve stress (its page on exam stress).", "RCN": "It boosts happiness and reduces stress and the risk of anxiety and depression.", "WHO": "Fewer symptoms of depression."}},
  {"id": "N3", "section": "normal", "text": "Being active helps your teen concentrate and learn.", "says": {"HSE": ["hse-physical-activity"], "CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-physical-activity-teens"], "SST": ["sst-fysisk-aktivitet-5-17"], "1177": ["se-1177-rora-pa-sig"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"HSE": "no age given", "CPS": "no age given"}},
  {"id": "N5", "section": "normal", "text": "Being active during the day helps your teen sleep.", "says": {"HSE": ["hse-physical-activity"], "AAP": ["aap-teen-trouble-falling-asleep"], "RCN": ["rcn-physical-activity-teens", "rcn-better-sleep-for-teens"], "1177": ["se-1177-rora-pa-sig"], "UNICEF": ["unicef-eca-teen-tired"]}, "range": {"HSE": "no age given", "AAP": "no age given", "UNICEF": "no age given"}},
  {"id": "N6", "section": "normal", "text": "Being active can build your teen's self-confidence.", "says": {"HSE": ["hse-physical-activity"], "CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-physical-activity-teens"], "1177": ["se-1177-rora-pa-sig"]}, "range": {"HSE": "no age given", "CPS": "no age given"}},
  {"id": "N8", "section": "normal", "text": "Being active while young helps build habits that last into adult life.", "says": {"CPS": ["cps-physical-activity-children-youth"], "1177": ["se-1177-rora-pa-sig"], "KH": ["kidshealth-adolescent-brain-development"]}, "range": {"CPS": "no age given"}, "detail": {"KH": "The teen years are a key time to build good habits, like being active."}},
  {"id": "PA1", "section": "much", "text": "Aim for at least 60 minutes of moderate to vigorous activity a day.", "says": {"NHS": ["nhs-physical-activity-5-18"], "HSE": ["hse-physical-activity"], "AAP": ["aap-teen-media-smart-safe"], "CPS": ["cps-physical-activity-adolescent", "cps-physical-activity-children-youth"], "RCN": ["rcn-physical-activity-teens", "rcn-healthy-screen-time-teens"], "SST": ["sst-fysisk-aktivitet-5-17"], "1177": ["se-1177-rora-pa-sig"], "KH": ["kidshealth-screen-time-tips"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"HSE": "no age given", "AAP": "no age given"}, "detail": {"NHS": "An average of at least 60 minutes a day across the week (for 5 to 18 years).", "HSE": "At least 1 hour each day, for older children and teenagers.", "AAP": "At least one hour of exercise each day (on its page about media use).", "CPS": "At least 60 minutes every day, things that make their heart beat faster (its advice for 13 to 17 years).", "RCN": "An hour or more every day, plus several hours of light activity (Australian guidelines, 5 to 18 years).", "SST": "At least 60 minutes every day (5 to 17 years).", "1177": "An average of at least 60 minutes a day, enough to raise the pulse and get a little out of breath (6 to 17 years).", "KH": "An hour of physical activity every day.", "WHO": "An average of at least 60 minutes a day across the week, mostly aerobic (5 to 17 years)."}},
  {"id": "PAm", "section": "much", "text": "Moderate activity makes your teen breathe faster than usual.", "says": {"NHS": ["nhs-physical-activity-5-18"], "CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-physical-activity-teens"], "SST": ["sst-fysisk-aktivitet-5-17"], "1177": ["se-1177-rora-pa-sig"]}, "range": {"CPS": "no age given"}, "detail": {"NHS": "It raises the heart rate and makes you feel warmer; you can still talk, but not sing.", "CPS": "They sweat more and breathe a little harder, but can still talk.", "RCN": "They huff and puff a bit, for example brisk walking, dancing, cycling or jogging.", "SST": "You get a little out of breath but can still hold a conversation.", "1177": "The pulse goes up and they get a little out of breath."}},
  {"id": "PAv", "section": "much", "text": "Vigorous activity makes your teen out of breath.", "says": {"CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-physical-activity-teens"], "SST": ["sst-fysisk-aktivitet-5-17"], "1177": ["se-1177-rora-pa-sig"]}, "range": {"CPS": "no age given"}, "detail": {"CPS": "They sweat and can only speak a few words between breaths.", "RCN": "Their heart rate goes up and they huff and puff a lot.", "SST": "It is hard to hold a conversation.", "1177": "They get out of breath and sweaty."}},
  {"id": "PA3", "section": "much", "text": "Include vigorous activity on at least 3 days a week.", "says": {"CPS": ["cps-physical-activity-adolescent", "cps-physical-activity-children-youth"], "RCN": ["rcn-physical-activity-teens"], "SST": ["sst-fysisk-aktivitet-5-17"], "1177": ["se-1177-rora-pa-sig"], "WHO": ["who-pa-sedentary-2020"]}},
  {"id": "PA2", "section": "much", "text": "Activity can be spread through the day; it doesn't have to be done all at once.", "says": {"NHS": ["nhs-physical-activity-5-18"], "HSE": ["hse-physical-activity"], "RCN": ["rcn-physical-activity-teens"]}, "range": {"HSE": "no age given"}},
  {"id": "PA7", "section": "much", "text": "Everyday activity counts, such as walking or cycling to school and active jobs around the home.", "says": {"NHS": ["nhs-physical-activity-5-18"], "HSE": ["hse-physical-activity"], "CPS": ["cps-physical-activity-adolescent", "cps-physical-activity-children-youth"], "RCN": ["rcn-physical-activity-teens", "rcn-going-out-independently-teens"], "1177": ["se-1177-rora-pa-sig"], "KH": ["kidshealth-screen-time-tips"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"HSE": "no age given"}},
  {"id": "PA8", "section": "much", "text": "Do a mix of different activities across the week.", "says": {"NHS": ["nhs-physical-activity-5-18"], "CPS": ["cps-ready-for-sports"], "RCN": ["rcn-physical-activity-teens"], "SST": ["sst-fysisk-aktivitet-5-17"], "KH": ["kidshealth-screen-time-tips"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"CPS": "no age given"}},
  {"id": "PA5", "section": "much", "text": "Every bit of activity counts: some is better than none.", "says": {"HSE": ["hse-physical-activity"], "SST": ["sst-fysisk-aktivitet-5-17"], "1177": ["se-1177-rora-pa-sig"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"HSE": "no age given"}, "detail": {"1177": "A little movement is better than none, for young people who can't move much, for example because of a long-term illness or disability."}},
  {"id": "DIS", "section": "much", "text": "Being active matters for teens with a disability or long-term illness too, as much as they are able.", "says": {"NHS": ["nhs-physical-activity-5-18"], "CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-physical-activity-teens"], "1177": ["se-1177-rora-pa-sig"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"CPS": "no age given"}, "detail": {"NHS": "For young people with a disability: aim for 20 minutes a day, in smaller chunks if needed.", "WHO": "If they don't meet the guideline, some activity still brings health benefits."}},
  {"id": "ST1", "section": "strength", "text": "Include activities that strengthen muscles and bones on at least 3 days a week.", "says": {"HSE": ["hse-physical-activity"], "CPS": ["cps-physical-activity-adolescent", "cps-physical-activity-children-youth"], "RCN": ["rcn-physical-activity-teens"], "SST": ["sst-fysisk-aktivitet-5-17"], "1177": ["se-1177-rora-pa-sig"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"HSE": "no age given"}, "note": "The NHS says to do exercises that strengthen muscles and bones every week, without giving a number of days."},
  {"id": "ST2", "section": "strength", "text": "Body-weight exercises, such as push-ups, sit-ups and squats, help strengthen muscles.", "says": {"NHS": ["nhs-physical-activity-5-18"], "CPS": ["cps-physical-activity-adolescent"], "RCN": ["rcn-physical-activity-teens"], "SST": ["sst-fysisk-aktivitet-5-17"], "1177": ["se-1177-rora-pa-sig"]}, "range": {"CPS": "no age given"}, "detail": {"NHS": "Sit-ups, press-ups and similar exercises, for young people.", "SST": "For older children, exercises for the big muscle groups, with their own body weight or lighter weights.", "1177": "For example push-ups, or training at a gym."}},
  {"id": "ST2r", "section": "strength", "text": "Running, jumping and sports such as gymnastics or basketball also strengthen muscles and bones.", "says": {"NHS": ["nhs-physical-activity-5-18"], "CPS": ["cps-physical-activity-adolescent", "cps-physical-activity-children-youth"], "RCN": ["rcn-physical-activity-teens"]}, "range": {"CPS": "no age given"}},
  {"id": "ST3", "section": "strength", "text": "Your teen can do strength training with weights or at a gym, once someone has shown them how to do it safely.", "says": {"NHS": ["nhs-physical-activity-5-18"], "1177": ["se-1177-rora-pa-sig"]}, "safety": true, "detail": {"NHS": "A qualified adult should train them to use weights correctly and supervise them.", "1177": "They need instruction before training on their own at a gym."}},
  {"id": "SD0", "section": "sitting", "text": "Cut down the time your teen spends sitting still.", "says": {"NHS": ["nhs-physical-activity-5-18", "nhs-healthy-weight-children"], "HSE": ["hse-physical-activity"], "CPS": ["cps-physical-activity-adolescent", "cps-physical-activity-children-youth"], "SST": ["sst-fysisk-aktivitet-5-17"], "KH": ["kidshealth-screen-time-tips"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"HSE": "no age given", "CPS": "no age given"}, "detail": {"HSE": "For example, limit time on screens.", "CPS": "Including sitting time, car travel and time indoors.", "WHO": "Especially recreational screen time."}},
  {"id": "SD1", "section": "sitting", "text": "Break up long spells of sitting with some activity.", "says": {"NHS": ["nhs-physical-activity-5-18"], "CPS": ["cps-physical-activity-adolescent"], "RCN": ["rcn-physical-activity-teens"], "SST": ["sst-fysisk-aktivitet-5-17"], "1177": ["se-1177-rora-pa-sig"]}, "range": {"CPS": "no age given"}, "detail": {"RCN": "For example, short bursts of activity between homework tasks.", "SST": "Mix time sitting still and time being active through the day."}},
  {"id": "SD2", "section": "sitting", "text": "Make sure screen time doesn't crowd out time for being active.", "says": {"AAP": ["aap-unhealthy-video-gaming"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-physical-activity-teens", "rcn-healthy-screen-time-teens"], "NL": ["nji-goede-schermtijd"], "SST": ["sst-tf-god-skaermtid"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-safe-online"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "no age given", "CPS": "no age given", "NL": "no age given", "SST": "no age given", "UNICEF": "no age given"}},
  {"id": "SD3", "section": "sitting", "text": "Screens can also get your teen moving, for example with dance or exercise games and workout videos.", "says": {"RCN": ["rcn-physical-activity-teens"], "1177": ["se-1177-rora-pa-sig"], "UNICEF": ["unicef-safe-online"]}, "range": {"UNICEF": "no age given"}},
  {"id": "EN0", "section": "encourage", "text": "Encourage and support your teen to keep active.", "says": {"CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-teen-mental-health"], "SST": ["sst-skaermbrug"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-14-ways-mental-wellbeing"], "KH": ["kidshealth-parenting-teens-sleep"]}, "range": {"CPS": "no age given", "HPB": "no age given"}, "detail": {"CPS": "Every day, for example walking or cycling to a friend's house.", "SST": "Through the day, and preferably at least 60 minutes every day.", "KH": "Daily exercise, at least 2 hours before bedtime."}},
  {"id": "EN1", "section": "encourage", "text": "Help your teen find activities they enjoy.", "says": {"CPS": ["cps-physical-activity-children-youth", "cps-ready-for-sports"], "RCN": ["rcn-physical-activity-teens"], "1177": ["se-1177-rora-pa-sig", "1177-barn-och-skarmar"], "WHO": ["who-pa-sedentary-2020"]}, "detail": {"CPS": "Activities should be fun and include friends (its advice for 13 to 17 years)."}},
  {"id": "EN6", "section": "encourage", "text": "Being active doesn't have to mean competitive sport: other activities count too.", "says": {"CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-physical-activity-teens"], "1177": ["se-1177-rora-pa-sig"]}, "detail": {"CPS": "For example, personal fitness such as a class after school, or non-competitive games.", "RCN": "For example walking with friends or family, swimming, the gym, online workouts, or groups such as youth clubs or Scouts."}},
  {"id": "EN2", "section": "encourage", "text": "Be a role model by being active yourself.", "says": {"NHS": ["nhs-healthy-weight-children"], "CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-physical-activity-teens"], "KH": ["kidshealth-parenting-teens-role-model"]}, "range": {"NHS": "no age given", "CPS": "no age given"}},
  {"id": "EN3", "section": "encourage", "text": "Be active together as a family.", "says": {"NHS": ["nhs-healthy-weight-children"], "CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-physical-activity-teens"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-14-ways-mental-wellbeing"], "KH": ["kidshealth-parenting-teens-role-model"]}, "range": {"NHS": "no age given", "CPS": "no age given", "HPB": "no age given"}},
  {"id": "EN4", "section": "encourage", "text": "Encourage your teen to be active with friends.", "says": {"CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-physical-activity-teens"]}},
  {"id": "EN5", "section": "encourage", "text": "Help your teen plan how to fit activity into a busy week.", "says": {"RCN": ["rcn-physical-activity-teens", "rcn-healthy-screen-time-teens"], "KH": ["kidshealth-screen-time-tips"]}, "detail": {"RCN": "For example, a weekly plan that balances activity with homework, work, friends and screen time.", "KH": "Plan physical activity to balance it with time on screens."}},
  {"id": "SP1", "section": "sport", "text": "Sport doesn't have to be about winning or being the best.", "says": {"AAP": ["aap-early-late-bloomer-sports"], "1177": ["se-1177-rora-pa-sig"]}, "detail": {"AAP": "Don't be downhearted if your teen isn't the star: what matters is that they keep playing, improving and learning new skills. Success depends on skills, not just size, which matters for teens who develop later than others.", "1177": "It is about finding joy in moving, not competing and performing."}},
  {"id": "SP3", "section": "sport", "text": "Make sure sport and other after-school activities leave enough time for sleep.", "says": {"AAP": ["aap-sleep-hours"], "RCN": ["rcn-sleep-teens"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "Avoid overscheduling.", "RCN": "If activities cut into your teen's sleep, talk about it; some may be moved to another time."}},
  {"id": "SF2", "section": "safe", "text": "Choose activities that suit your teen's age, ability and experience.", "says": {"NHS": ["nhs-physical-activity-5-18"], "CPS": ["cps-physical-activity-children-youth"], "WHO": ["who-pa-sedentary-2020"]}, "safety": true, "range": {"CPS": "no age given"}},
  {"id": "SF3", "section": "safe", "text": "Start new activities gently and build up bit by bit.", "says": {"NHS": ["nhs-physical-activity-5-18"], "SST": ["sst-fysisk-aktivitet-5-17"], "WHO": ["who-pa-sedentary-2020"]}, "safety": true},
  {"id": "SF4", "section": "safe", "text": "Make sure your teen uses the right protective equipment for their sport or activity.", "says": {"NHS": ["nhs-physical-activity-5-18"], "AAP": ["aap-early-late-bloomer-sports"], "CPS": ["cps-physical-activity-children-youth"]}, "safety": true, "range": {"CPS": "no age given"}, "detail": {"NHS": "For example, for cycling and skateboarding.", "AAP": "Check that it fits properly, from pads and helmets to mouthguards and shoes.", "CPS": "For example, for cycling, skating, skateboarding and soccer."}},
  {"id": "SF5", "section": "safe", "text": "Look for coaches who understand how puberty and growth spurts affect young athletes.", "says": {"AAP": ["aap-early-late-bloomer-sports"]}, "safety": true, "detail": {"AAP": "Teens are more likely to be injured during the growth spurt, and poor coaching is a key reason for many sports injuries."}},
  {"id": "HL1", "section": "help", "text": "If your teen has a health condition or disability, get medical advice on the right kind and amount of exercise.", "says": {"NHS": ["nhs-physical-activity-5-18"], "CPS": ["cps-physical-activity-children-youth"], "WHO": ["who-pa-sedentary-2020"]}, "safety": true, "range": {"CPS": "no age given"}, "detail": {"CPS": "Talk to their doctor before they start any type of physical activity.", "WHO": "For young people living with a disability: a health professional or a disability and activity specialist."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Being active at this age", intro: "What bodies say being active does for young people between the 13th and 18th birthdays." },
  { id: "much", theme: "moving", title: "How much activity" },
  { id: "strength", theme: "moving", title: "Muscle and bone strengthening" },
  { id: "sitting", theme: "moving", title: "Sitting less, and screens" },
  { id: "encourage", theme: "moving", title: "Helping your teen stay active" },
  { id: "sport", theme: "moving", title: "Sport" },
  { id: "safe", theme: "moving", title: "Exercising safely" },
  { id: "help", theme: "help", title: "Being active" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 13–17 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "active", title: "Being active", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [156, 216];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N2": {"HSE": [null], "CPS": [null], "RCN": [[108, 216]], "SST": [[60, 216]], "1177": [[0, 216]], "KH": [[0, 216]], "WHO": [[60, 216]]},
  "N4": {"NHS": [null], "HSE": [null], "CPS": [null], "RCN": [[108, 216]], "SST": [[60, 216]], "1177": [[0, 216]], "WHO": [[60, 216]]},
  "N3": {"HSE": [null], "CPS": [null], "RCN": [[108, 216]], "SST": [[60, 216]], "1177": [[0, 216]], "WHO": [[60, 216]]},
  "N5": {"HSE": [null], "AAP": [null], "RCN": [[108, 216]], "1177": [[0, 216]], "UNICEF": [null]},
  "N6": {"HSE": [null], "CPS": [null], "RCN": [[108, 216]], "1177": [[0, 216]]},
  "N8": {"CPS": [null], "1177": [[0, 216]], "KH": [[120, 228]]},
  "PA1": {"NHS": [[60, 216]], "HSE": [null], "AAP": [null], "CPS": [[156, 216], null], "RCN": [[108, 216], [144, 216]], "SST": [[60, 216]], "1177": [[72, 216]], "KH": [[0, 216]], "WHO": [[60, 216]]},
  "PAm": {"NHS": [[60, 216]], "CPS": [null], "RCN": [[108, 216]], "SST": [[60, 216]], "1177": [[72, 216]]},
  "PAv": {"CPS": [null], "RCN": [[108, 216]], "SST": [[60, 216]], "1177": [[72, 216]]},
  "PA3": {"CPS": [[156, 216], null], "RCN": [[108, 216]], "SST": [[60, 216]], "1177": [[72, 216]], "WHO": [[60, 216]]},
  "PA2": {"NHS": [[60, 216]], "HSE": [null], "RCN": [[108, 216]]},
  "PA7": {"NHS": [[60, 216]], "HSE": [null], "CPS": [[156, 216], null], "RCN": [[108, 216], [144, 216]], "1177": [[72, 216]], "KH": [[0, 216]], "WHO": [[60, 216]]},
  "PA8": {"NHS": [[60, 216]], "CPS": [null], "RCN": [[108, 216]], "SST": [[60, 216]], "KH": [[0, 216]], "WHO": [[60, 216]]},
  "PA5": {"HSE": [null], "SST": [[60, 216]], "1177": [[72, 216]], "WHO": [[60, 216]]},
  "DIS": {"NHS": [[60, 216]], "CPS": [null], "RCN": [[108, 216]], "1177": [[72, 216]], "WHO": [[60, 216]]},
  "ST1": {"HSE": [null], "CPS": [[156, 216], null], "RCN": [[108, 216]], "SST": [[60, 216]], "1177": [[72, 216]], "WHO": [[60, 216]]},
  "ST2": {"NHS": [[60, 216]], "CPS": [null], "RCN": [[108, 216]], "SST": [[60, 216]], "1177": [[72, 216]]},
  "ST2r": {"NHS": [[60, 216]], "CPS": [null], "RCN": [[108, 216]]},
  "ST3": {"NHS": [[60, 216]], "1177": [[72, 216]]},
  "SD0": {"NHS": [[60, 216], null], "HSE": [null], "CPS": [null], "SST": [[60, 216]], "KH": [[0, 216]], "WHO": [[60, 216]]},
  "SD1": {"NHS": [[60, 216]], "CPS": [null], "RCN": [[108, 216]], "SST": [[60, 216]], "1177": [[0, 216]]},
  "SD2": {"AAP": [null], "CPS": [null], "RCN": [[108, 216], [144, 216]], "NL": [null], "SST": [null], "1177": [[0, 216]], "UNICEF": [null], "KH": [[0, 216]]},
  "SD3": {"RCN": [[108, 216]], "1177": [[0, 216]], "UNICEF": [null]},
  "EN0": {"CPS": [null], "RCN": [[108, 216]], "SST": [[60, 216]], "1177": [[0, 216]], "HPB": [null], "KH": [[120, 228]]},
  "EN1": {"CPS": [[156, 216], null], "RCN": [[108, 216]], "1177": [[0, 216], [72, 216]], "WHO": [[60, 216]]},
  "EN6": {"CPS": [[156, 216]], "RCN": [[108, 216]], "1177": [[72, 216]]},
  "EN2": {"NHS": [null], "CPS": [null], "RCN": [[108, 216]], "KH": [[156, 228]]},
  "EN3": {"NHS": [null], "CPS": [null], "RCN": [[108, 216]], "1177": [[0, 216]], "HPB": [null], "KH": [[156, 228]]},
  "EN4": {"CPS": [[156, 216], null], "RCN": [[108, 216]]},
  "EN5": {"RCN": [[108, 216], [144, 216]], "KH": [[0, 216]]},
  "SP1": {"AAP": [[144, 216]], "1177": [[72, 216]]},
  "SP3": {"AAP": [null], "RCN": [[144, 216]]},
  "SF2": {"NHS": [[60, 216]], "CPS": [null], "WHO": [[60, 216]]},
  "SF3": {"NHS": [[60, 216]], "SST": [[60, 216]], "WHO": [[60, 216]]},
  "SF4": {"NHS": [[60, 216]], "AAP": [[144, 216]], "CPS": [null]},
  "SF5": {"AAP": [[144, 216]]},
  "HL1": {"NHS": [[60, 216]], "CPS": [null], "WHO": [[60, 216]]},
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
  { ref: "aap-early-late-bloomer-sports", body: "AAP", flag: "last Updated 7/29/2016: older than 10 years" },
  { ref: "unicef-safe-online", body: "UNICEF", flag: "no date shown" },
  { ref: "nji-goede-schermtijd", body: "NL", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 19 Dec 2026; ledgers: project files parenting/13-18y/saved-A.tsv to saved-D.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [
  { id: "rcn-physical-activity-teens", file: "rcn_physical-activity-teens.html" },
  { id: "rcn-healthy-screen-time-teens", file: "rcn_healthy-screen-time-teens.html" },
  { id: "rcn-going-out-independently-teens", file: "rcn_going-out-independently-teens.html" },
  { id: "rcn-stress-in-teens", file: "rcn_stress-in-teens.html" },
  { id: "rcn-teen-mental-health", file: "rcn_teen-mental-health.html" },
  { id: "rcn-better-sleep-for-teens", file: "rcn_better-sleep-for-teens.html" },
  { id: "rcn-sleep-teens", file: "rcn_sleep-teens.html" },
  { id: "aap-early-late-bloomer-sports", file: "aap_early-late-bloomer-sports.html" },
  { id: "aap-teen-media-smart-safe", file: "aap_teen-media-smart-safe.html" },
  { id: "aap-teen-trouble-falling-asleep", file: "aap_teen-trouble-falling-asleep.html" },
  { id: "aap-unhealthy-video-gaming", file: "aap_unhealthy-video-gaming.html" },
  { id: "cps-physical-activity-adolescent", file: "cps_physical-activity-adolescent.html" },
  { id: "nhs-exam-stress", file: "nhs_exam-stress.html" },
  { id: "sst-fysisk-aktivitet-5-17", file: "sst_fysisk-aktivitet-5-17.pdf" },
  { id: "sst-tf-god-skaermtid", file: "sst_tf-god-skaermtid.html" },
  { id: "kidshealth-parenting-teens-role-model", file: "kidshealth_parenting-teens-role-model.html" },
  { id: "kidshealth-parenting-teens-sleep", file: "kidshealth_parenting-teens-sleep.html" },
  { id: "kidshealth-adolescent-brain-development", file: "kidshealth_adolescent-brain-development.html" },
  { id: "unicef-eca-teen-tired", file: "unicef_eca-teen-tired.html" },
];
