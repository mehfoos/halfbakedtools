// Sleep, 5–12 years (fifth to 13th birthday): what public health and professional bodies advise parents.
// First pass, 13 Dec 2026, by Claude (Opus 5.5, high effort), under the owner's delegation of judgement calls (13 Dec
// 2026). Second pass (late pages), 13 Dec 2026: CPS, NJi, AEP and KidsHealth NZ copies saved after the first pass
// added. Independent check to follow. Not on any page. Every tick was matched by program to the owner's copy; the
// exact words are in the project file parenting/5-12y/sleep-5-12y-first-pass-quotes.md. This file is generated:
// change parenting/5-12y/scripts/build_sleep.py and sleep_ev.py (project files), not this file.
// Scope: how much sleep, bedtime routines, the bedroom and screens before bed, worries and trouble getting to sleep,
// nightmares, night terrors and sleepwalking, and when to get help. Screens are kept to their effect on sleep (the
// screens topic covers screen time). Bedwetting is a signpost only (links to bodies' own pages).
// Age rule for this band (brief, 13 Dec 2026): a page counts if its range covers all of 5–12, starts inside the band
// and runs to the 13th birthday or later, or lies wholly inside it; not if it starts before the fifth birthday and
// ends inside the band. "a to b years" = [12a, 12(b+1)) months. A page with no age counts as "no age given"; a section
// with its own age heading takes that heading's range. Safeguard for wide bands (owner's decision, 6 Dec 2026):
// SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Calls (for ../DECISIONS.md; detail in the quotes file): Raising Children Network's nightmares page (3-11 years) is
// not counted (age rule); the AAP's school-age routine page is read as 5 to 12 years; 1177's "små barn" sections as
// under 6 by the page's own definition; Singapore's "Children 7-12 Years Old" section as (84, 156). No "Bodies differ"
// point. SW2, H2 and H3 are safety-related. Second pass: the CPS sleep page's sections with no age heading are general
// (0 to 18) and its "Children (6-12 years)" row is (72, 156); the NJi's "Puber (10-16)" page is (120, 204);
// KidsHealth NZ's "Managing Sleep Problems" pages are read by their own words ("primary school tamariki") as (72,
// 156), not by their preschool tag, and count by their own sentences only. The NHS healthy-sleep tips page was not
// saved (it redirects to The Sleep Charity). The bedwetting signpost uses a new kind, "bedwetting", that points.ts
// and components/Signpost.astro don't have yet (for the lead).
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "AAP" | "CPS" | "RCN" | "NL" | "AEP" | "1177"
  | "HPB" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-bedwetting"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-bedtime-routines-school-age", "aap-sleep-hours", "aap-sleep-and-health", "aap-back-to-school", "aap-ten-tips-school", "aap-5cs-school-age", "aap-bedwetting"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-healthy-sleep", "cps-bedwetting"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-school-age-sleep", "rcn-sleep-relaxation", "rcn-persistent-sleep-problems", "rcn-screen-time-sleep", "rcn-screen-time-6-11", "rcn-morning-routine"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-puber-slapen"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-miedos-fobias", "aep-problemas-sueno"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-barns-somn", "se-1177-somnbesvar", "1177-barn-och-skarmar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar", "se-1177-sangvatning"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-bedtime-habits", "hpb-abcs-screen-time"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-normal-sleep-primary", "kidshealth-bedtime-fading", "kidshealth-bedwetting"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "AEP", "1177"];

export type Section = "normal" | "routine" | "worries" | "nights" | "hours" | "room" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/5-12y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N3", "section": "normal", "text": "Getting enough sleep helps your child concentrate and manage their feelings and behaviour.", "says": {"AAP": ["aap-sleep-hours", "aap-sleep-and-health"], "RCN": ["rcn-school-age-sleep"], "AEP": ["aep-problemas-sueno"], "1177": ["se-1177-somnbesvar"], "KH": ["kidshealth-normal-sleep-primary"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "AEP": "no age given", "KH": "tags School-age (6-9 years) and Pre-teens (10-12 years)"}},
  {"id": "F0", "section": "normal", "text": "Nightmares are common in children of this age.", "says": {"CPS": ["cps-healthy-sleep"], "RCN": ["rcn-school-age-sleep"], "1177": ["se-1177-somnbesvar", "se-1177-utveckling-6-7-ar"]}, "range": {"RCN": "5-11 years"}},
  {"id": "T0", "section": "normal", "text": "Night terrors don't harm your child (agreed for 5 to 11 years).", "says": {"RCN": ["rcn-school-age-sleep"], "1177": ["se-1177-somnbesvar"]}, "range": {"RCN": "5-11 years"}},
  {"id": "T3", "section": "normal", "text": "Children usually don't remember a night terror the next day (agreed for 5 to 11 years).", "says": {"RCN": ["rcn-school-age-sleep"], "1177": ["se-1177-somnbesvar"]}, "range": {"RCN": "5-11 years"}},
  {"id": "T1", "section": "normal", "text": "Most children grow out of night terrors.", "says": {"CPS": ["cps-healthy-sleep"], "RCN": ["rcn-school-age-sleep"], "1177": ["se-1177-somnbesvar"]}, "range": {"RCN": "5-11 years"}, "detail": {"CPS": "They usually happen between the ages of 4 and 12.", "RCN": "They usually disappear by puberty.", "1177": "Most children stop while still young, and by puberty at the latest."}},
  {"id": "SW3", "section": "normal", "text": "Most children grow out of sleepwalking (agreed for 5 to 11 years).", "says": {"RCN": ["rcn-school-age-sleep"], "1177": ["se-1177-somnbesvar"]}, "range": {"RCN": "5-11 years"}, "detail": {"RCN": "Most grow out of it as teenagers.", "1177": "Most stop while they are still young, and by puberty at the latest."}},
  {"id": "SW0", "section": "normal", "text": "Stress or too little sleep can bring on sleepwalking (agreed for 5 to 11 years).", "says": {"RCN": ["rcn-school-age-sleep"], "1177": ["se-1177-somnbesvar"]}, "range": {"RCN": "5-11 years"}},
  {"id": "N5", "section": "normal", "text": "Fear of the dark is common, and it usually passes as children grow (agreed for 8 and 9-year-olds).", "says": {"AEP": ["aep-miedos-fobias"], "1177": ["se-1177-utveckling-8-9-ar"]}, "range": {"AEP": "no age given", "1177": "8-9 år"}, "detail": {"AEP": "It affects about 1 in 3 children from about age 2 and lessens by 8 to 9.", "1177": "Fear of the dark and of being alone is common in the first school years and nearly always passes by itself."}},
  {"id": "F8", "section": "normal", "text": "Nightmares can come after stressful events or changes, or with a fever.", "says": {"CPS": ["cps-healthy-sleep"], "1177": ["se-1177-somnbesvar"]}, "detail": {"CPS": "After a stressful physical or emotional event, or with a fever.", "1177": "When children learn new things or other changes happen, such as moving or starting school; also with a cold or fever."}},
  {"id": "B1", "section": "routine", "text": "Have a regular bedtime routine to help your child wind down for sleep.", "says": {"AAP": ["aap-bedtime-routines-school-age", "aap-back-to-school"], "RCN": ["rcn-school-age-sleep"], "NL": ["nji-puber-slapen"], "AEP": ["aep-miedos-fobias"], "1177": ["se-1177-barns-somn"], "HPB": ["hpb-bedtime-habits"]}, "range": {"RCN": "5-11 years", "NL": "Puber (10-16)", "AEP": "no age given", "HPB": "Children 7–12 Years Old"}},
  {"id": "B2", "section": "routine", "text": "Keep to regular times for going to bed and getting up, weekends included.", "says": {"AAP": ["aap-bedtime-routines-school-age", "aap-sleep-hours", "aap-sleep-and-health"], "RCN": ["rcn-school-age-sleep"], "NL": ["nji-puber-slapen"], "HPB": ["hpb-bedtime-habits"]}, "range": {"RCN": "5-11 years", "NL": "Puber (10-16)", "HPB": "Children 7–12 Years Old"}, "detail": {"AAP": "On one page: keep weekend wake-up times within about an hour of the usual time.", "NL": "A lie-in at the weekend, ideally no more than two hours later than on weekdays.", "HPB": "Encourage your child to keep to their bedtime at weekends and in school holidays too."}},
  {"id": "B3", "section": "routine", "text": "Choose calm, quiet activities before bed, not exciting or active ones.", "says": {"AAP": ["aap-sleep-and-health"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-school-age-sleep", "rcn-screen-time-sleep"], "NL": ["nji-puber-slapen"], "AEP": ["aep-miedos-fobias"], "1177": ["se-1177-barns-somn"]}, "range": {"AAP": "no age given", "NL": "Puber (10-16)", "AEP": "no age given"}},
  {"id": "B4", "section": "routine", "text": "Reading or a story together can be part of the bedtime routine.", "says": {"AAP": ["aap-bedtime-routines-school-age", "aap-back-to-school"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-school-age-sleep"], "NL": ["nji-puber-slapen"], "AEP": ["aep-miedos-fobias"], "1177": ["se-1177-barns-somn"]}, "range": {"RCN": "5-11 years", "NL": "Puber (10-16)", "AEP": "no age given"}},
  {"id": "B5", "section": "routine", "text": "A bath or shower before bed can help your child wind down.", "says": {"AAP": ["aap-sleep-and-health", "aap-back-to-school"], "RCN": ["rcn-school-age-sleep"], "NL": ["nji-puber-slapen"], "1177": ["se-1177-barns-somn"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "Puber (10-16)"}},
  {"id": "B7", "section": "routine", "text": "Let your child take more charge of their bedtime routine as they get older (agreed for 7 to 12 years).", "says": {"AAP": ["aap-bedtime-routines-school-age"], "NL": ["nji-puber-slapen"], "HPB": ["hpb-bedtime-habits"]}, "range": {"NL": "Puber (10-16)", "HPB": "Children 7–12 Years Old"}, "detail": {"AAP": "Step back slowly, giving your child limited choices.", "NL": "Agree bedtimes together; young people in puberty often like to have a say.", "HPB": "Work out a bedtime schedule together."}},
  {"id": "B8", "section": "routine", "text": "Avoid caffeine, in drinks such as tea, coffee and cola, especially later in the day.", "says": {"AAP": ["aap-sleep-and-health"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-school-age-sleep"], "NL": ["nji-puber-slapen"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "Puber (10-16)"}, "detail": {"AAP": "For 4 to 6 hours before bedtime.", "CPS": "Don't give your child anything with caffeine, such as chocolate or pop.", "RCN": "Also sports drinks and chocolate; especially in the late afternoon and evening.", "NL": "No drinks with caffeine, such as cola or energy drinks, after 2 pm."}},
  {"id": "W0", "section": "worries", "text": "Worries can make it hard for your child to fall asleep.", "says": {"AAP": ["aap-sleep-and-health"], "RCN": ["rcn-school-age-sleep"], "1177": ["se-1177-barns-somn", "se-1177-somnbesvar", "se-1177-utveckling-6-7-ar"]}, "range": {"AAP": "no age given", "RCN": "5-11 years"}},
  {"id": "W1", "section": "worries", "text": "Breathing exercises or other ways to relax can help your child wind down for sleep.", "says": {"AAP": ["aap-sleep-and-health", "aap-5cs-school-age"], "RCN": ["rcn-school-age-sleep", "rcn-sleep-relaxation"], "HPB": ["hpb-bedtime-habits"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "HPB": "Children 7–12 Years Old"}},
  {"id": "W3", "section": "worries", "text": "Writing down or drawing worries before bed can help your child let go of them (agreed for 5 to 11 years).", "says": {"AAP": ["aap-sleep-and-health"], "RCN": ["rcn-sleep-relaxation"]}, "range": {"AAP": "no age given", "RCN": "5-11 years"}, "detail": {"RCN": "For example, a worry box: worries go into the box at bedtime and you talk about them the next day."}},
  {"id": "W4", "section": "worries", "text": "Talking with your child about what's worrying them can help them sleep (agreed for 5 to 11 years).", "says": {"RCN": ["rcn-sleep-relaxation"], "1177": ["se-1177-somnbesvar", "se-1177-utveckling-6-7-ar"]}, "range": {"RCN": "5-11 years"}, "detail": {"RCN": "Talk about bedtime worries the next day.", "1177": "Talking about what your child thinks and feels can help them sleep more calmly."}},
  {"id": "W5", "section": "worries", "text": "If your child is scared at bedtime, you can stay with them until they fall asleep.", "says": {"AEP": ["aep-miedos-fobias"], "1177": ["se-1177-somnbesvar"]}, "range": {"AEP": "no age given"}, "note": "On sleeping in your bed: Sweden's 1177 says some older children need closeness at night and sharing a bed works for some families; the Spanish Paediatric Association says to think carefully before letting a child come into your bed because of night-time fears."},
  {"id": "W6", "section": "worries", "text": "If your child doesn't like the dark, a night light, a light left on nearby or a door left open is fine.", "says": {"AAP": ["aap-sleep-and-health"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-sleep-relaxation"], "AEP": ["aep-miedos-fobias"], "1177": ["se-1177-somnbesvar"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "AEP": "no age given"}},
  {"id": "W7", "section": "worries", "text": "A comfort object, such as a soft toy or blanket, can help your child feel safe at bedtime.", "says": {"CPS": ["cps-healthy-sleep"], "1177": ["se-1177-somnbesvar"]}, "detail": {"CPS": "For a child upset that you aren't there; also a long cuddle before bedtime.", "1177": "After nightmares, ask whether your child would like a soft toy with them."}, "note": "The AAP's pages differ: one lets school-age children choose a set number of soft toys for bed; another says not to keep toys in children's beds."},
  {"id": "W8", "section": "worries", "text": "Avoid arguments and stressful subjects late in the evening (agreed for 10 to 12 years).", "says": {"AAP": ["aap-sleep-and-health"], "NL": ["nji-puber-slapen"]}, "range": {"AAP": "no age given", "NL": "Puber (10-16)"}, "detail": {"AAP": "Arguing at night is unlikely to solve anything and is likely to spoil everyone's sleep.", "NL": "Don't ask about things like marks or homework late in the evening; talk about the day in the afternoon or at mealtimes."}},
  {"id": "F1", "section": "nights", "text": "If your child has a nightmare, comfort them until they settle.", "says": {"CPS": ["cps-healthy-sleep"], "1177": ["se-1177-somnbesvar"]}, "detail": {"CPS": "Talk calmly, cuddle and reassure your child.", "1177": "Calm and hold your child, and help them get back to sleep."}},
  {"id": "F1d", "section": "nights", "text": "After a nightmare, reassure your child that it was only a dream.", "says": {"CPS": ["cps-healthy-sleep"], "1177": ["se-1177-somnbesvar"]}, "detail": {"CPS": "Tell your child it is their imagination and monsters aren't real; don't \"search for monsters\"."}},
  {"id": "F5", "section": "nights", "text": "Limit scary, violent or stressful content: it can affect your child's sleep.", "says": {"AAP": ["aap-sleep-and-health"], "RCN": ["rcn-screen-time-sleep"], "NL": ["nji-puber-slapen"]}, "range": {"AAP": "no age given", "NL": "Puber (10-16)"}, "detail": {"AAP": "Avoid frightening content within 2 hours of bedtime.", "RCN": "At any time of day, not only before bed.", "NL": "An exciting series in the evening makes it harder to relax."}},
  {"id": "T2b", "section": "nights", "text": "Don't try to wake your child during a night terror.", "says": {"CPS": ["cps-healthy-sleep"], "1177": ["se-1177-somnbesvar"]}, "detail": {"CPS": "If you wake your child, they are likely to be confused and may take longer to settle back to sleep.", "1177": "Sit calmly beside your child so they can go back to sleep."}},
  {"id": "SW1", "section": "nights", "text": "If your child sleepwalks, gently lead them back to bed without waking them.", "says": {"CPS": ["cps-healthy-sleep"], "1177": ["se-1177-somnbesvar"]}},
  {"id": "SW2", "section": "nights", "text": "If your child sleepwalks, make the home safe: think about stairs, outside doors and things they could trip over.", "says": {"CPS": ["cps-healthy-sleep"], "1177": ["se-1177-somnbesvar"]}, "safety": true},
  {"id": "S1", "section": "hours", "text": "Every child needs a different amount of sleep.", "says": {"AAP": ["aap-sleep-hours"], "CPS": ["cps-healthy-sleep"], "1177": ["se-1177-barns-somn"]}, "range": {"AAP": "no age given"}},
  {"id": "S2", "section": "hours", "text": "Most children aged 6 to 12 need about 9 to 11 hours of sleep a night.", "says": {"CPS": ["cps-healthy-sleep"], "RCN": ["rcn-school-age-sleep", "rcn-screen-time-sleep"], "1177": ["se-1177-barns-somn"], "KH": ["kidshealth-normal-sleep-primary"]}, "range": {"CPS": "Children (6-12 years) (chart row)", "RCN": "5-11 years", "1177": "6–12 år", "KH": "tags School-age (6-9 years) and Pre-teens (10-12 years)"}, "detail": {"CPS": "9 to 12 hours in 24 hours at 6 to 12 years, as a general guide.", "RCN": "9 to 11 hours a night at 5 to 11 years.", "1177": "About 9 to 11 hours in 24 hours at 6 to 12 years.", "KH": "10 to 11 hours a night for school-aged children."}, "note": "The Netherlands Youth Institute (NJi) says young people in puberty (10 to 16) need 8 to 10 hours a night."},
  {"id": "S3", "section": "hours", "text": "Set a bedtime that leaves time for enough sleep before your child has to get up.", "says": {"AAP": ["aap-ten-tips-school"], "RCN": ["rcn-school-age-sleep", "rcn-morning-routine"], "HPB": ["hpb-bedtime-habits"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "HPB": "no age given"}, "detail": {"RCN": "For example, in bed before 9 pm for a child who wakes at 7 am and needs about 10 hours.", "HPB": "For example, a bedtime around 9 pm for a primary schooler who wakes at 6 am."}},
  {"id": "S4", "section": "hours", "text": "To move bedtime earlier, do it gradually, a little at a time (agreed for 6 to 12 years).", "says": {"HPB": ["hpb-bedtime-habits"], "KH": ["kidshealth-bedtime-fading"]}, "range": {"HPB": "no age given", "KH": "primary school tamariki (its own words; read with its School-age and Pre-teens tags)"}, "detail": {"HPB": "If your child finds a new bedtime hard, 10 minutes earlier each week.", "KH": "Start from when your child usually falls asleep; once they fall asleep quickly, 15 minutes earlier every few days."}},
  {"id": "S5", "section": "hours", "text": "Around puberty, children start to feel sleepy later, and to go to bed and get up later.", "says": {"AAP": ["aap-sleep-hours"], "RCN": ["rcn-school-age-sleep"], "NL": ["nji-puber-slapen"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "Puber (10-16)"}, "detail": {"AAP": "Sleep-wake cycles shift up to two hours later at the start of puberty.", "RCN": "From around 12 years; they still need plenty of good-quality sleep.", "NL": "The body clock shifts in puberty, so feeling tired late and wanting to sleep in is normal."}},
  {"id": "D0", "section": "room", "text": "Using screens before bed can make it harder for your child to fall asleep.", "says": {"AAP": ["aap-sleep-and-health"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-screen-time-sleep", "rcn-screen-time-6-11"], "NL": ["nji-puber-slapen"], "1177": ["se-1177-barns-somn", "1177-barn-och-skarmar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "HPB": ["hpb-bedtime-habits"]}, "range": {"AAP": "no age given", "NL": "Puber (10-16)", "HPB": "Children 7–12 Years Old"}},
  {"id": "D1", "section": "room", "text": "Turn screens off well before bedtime.", "says": {"AAP": ["aap-sleep-hours", "aap-sleep-and-health", "aap-back-to-school"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-school-age-sleep", "rcn-screen-time-sleep", "rcn-screen-time-6-11"], "1177": ["se-1177-barns-somn", "se-1177-somnbesvar", "1177-barn-och-skarmar"], "HPB": ["hpb-bedtime-habits", "hpb-abcs-screen-time"]}, "range": {"AAP": "no age given", "HPB": "no age given"}, "detail": {"AAP": "At least 1 hour (one page); 30 to 60 minutes (another).", "RCN": "The hour before bed.", "1177": "At least an hour (two pages); 30 to 60 minutes (another).", "HPB": "At least an hour."}},
  {"id": "D2", "section": "room", "text": "Keep phones and other screens out of your child's bedroom at night.", "says": {"AAP": ["aap-sleep-hours", "aap-sleep-and-health"], "RCN": ["rcn-sleep-relaxation", "rcn-screen-time-sleep", "rcn-screen-time-6-11"], "NL": ["nji-puber-slapen"], "1177": ["se-1177-barns-somn", "se-1177-somnbesvar", "1177-barn-och-skarmar"], "HPB": ["hpb-bedtime-habits"]}, "range": {"AAP": "no age given", "NL": "Puber (10-16)", "HPB": "Children 7–12 Years Old"}},
  {"id": "D3", "section": "room", "text": "A quiet, dark or dimly lit bedroom helps sleep.", "says": {"AAP": ["aap-sleep-and-health"], "RCN": ["rcn-school-age-sleep", "rcn-sleep-relaxation"], "NL": ["nji-puber-slapen"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "Puber (10-16)"}, "detail": {"NL": "Cool and dark, with fresh air and blackout curtains."}},
  {"id": "D4", "section": "room", "text": "Dim the lights in the evening before bed.", "says": {"AAP": ["aap-sleep-hours"], "1177": ["se-1177-barns-somn", "se-1177-somnbesvar"]}, "range": {"AAP": "no age given"}},
  {"id": "D5", "section": "room", "text": "Daylight during the day, especially in the morning, helps sleep.", "says": {"AAP": ["aap-sleep-hours", "aap-sleep-and-health"], "RCN": ["rcn-school-age-sleep"], "NL": ["nji-puber-slapen"], "1177": ["se-1177-barns-somn"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "Puber (10-16)"}},
  {"id": "D6", "section": "room", "text": "Being active outdoors during the day helps sleep.", "says": {"AAP": ["aap-sleep-hours"], "RCN": ["rcn-screen-time-sleep"], "NL": ["nji-puber-slapen"], "1177": ["se-1177-barns-somn"]}, "range": {"AAP": "no age given", "NL": "Puber (10-16)"}, "detail": {"1177": "Moving about outdoors at least an hour every day."}},
  {"id": "D9", "section": "room", "text": "Keep daytime naps short or avoid them, so your child is tired at bedtime (agreed for 10 to 12 years).", "says": {"AAP": ["aap-sleep-and-health"], "NL": ["nji-puber-slapen"]}, "range": {"AAP": "no age given", "NL": "Puber (10-16)"}, "detail": {"AAP": "Older children should limit naps to 20 to 30 minutes; longer ones may make it harder to fall asleep.", "NL": "Try to stop your child lounging on the sofa for long or napping in the afternoon."}},
  {"id": "D7", "section": "room", "text": "Screen habits at bedtime are easier when the whole family follows them, parents included.", "says": {"AAP": ["aap-sleep-hours", "aap-sleep-and-health", "aap-5cs-school-age"], "1177": ["1177-barn-och-skarmar"]}, "range": {"AAP": "no age given"}},
  {"id": "H5", "section": "help", "text": "Most children's sleep problems, such as nightmares and night terrors, pass on their own without treatment.", "says": {"RCN": ["rcn-persistent-sleep-problems"], "1177": ["se-1177-somnbesvar"]}},
  {"id": "H1", "section": "help", "text": "Talk to your doctor if your child's sleep problems go on.", "says": {"AAP": ["aap-sleep-hours"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-school-age-sleep", "rcn-persistent-sleep-problems"], "AEP": ["aep-problemas-sueno"], "1177": ["se-1177-barns-somn", "se-1177-somnbesvar"], "KH": ["kidshealth-normal-sleep-primary"]}, "range": {"AAP": "no age given", "AEP": "no age given", "KH": "tags School-age (6-9 years) and Pre-teens (10-12 years)"}, "detail": {"CPS": "If your child often has trouble falling asleep and screens, caffeine or upsetting events aren't the cause.", "RCN": "Especially if good sleep habits haven't helped.", "AEP": "With signs such as taking more than half an hour to fall asleep, or when sleep problems affect daily life.", "1177": "The child health centre, the school health service, a health centre or a children's clinic; for example if your child has slept badly for a long time.", "KH": "If you're worried."}},
  {"id": "H2", "section": "help", "text": "If your child snores, or seems to pause or struggle to breathe in their sleep, talk to a doctor.", "says": {"AAP": ["aap-sleep-and-health"], "CPS": ["cps-healthy-sleep"], "RCN": ["rcn-school-age-sleep"], "AEP": ["aep-problemas-sueno"]}, "safety": true, "range": {"AAP": "no age given", "RCN": "5-11 years", "AEP": "no age given"}},
  {"id": "H3", "section": "help", "text": "Talk to a doctor before giving your child sleep medicine or supplements such as melatonin.", "says": {"AAP": ["aap-sleep-and-health"], "RCN": ["rcn-persistent-sleep-problems"]}, "safety": true, "range": {"AAP": "no age given"}, "detail": {"AAP": "Not all health providers agree that melatonin and other supplements are a good choice for children.", "RCN": "Give sleep medicine only if your doctor advises it and is supervising the treatment."}, "note": "Raising Children Network says sleep medicines usually aren't the solution to children's sleep problems."},
  {"id": "H8", "section": "help", "text": "Talk to a doctor if your child has night terrors often or they go on.", "says": {"CPS": ["cps-healthy-sleep"], "1177": ["se-1177-somnbesvar"]}, "detail": {"CPS": "If they persist.", "1177": "If your child often has night terrors."}},
  {"id": "H9", "section": "help", "text": "Talk to a doctor if your child's sleepwalking goes on or causes problems.", "says": {"CPS": ["cps-healthy-sleep"], "AEP": ["aep-problemas-sueno"], "1177": ["se-1177-somnbesvar"]}, "range": {"AEP": "no age given"}, "detail": {"CPS": "If the problem continues.", "AEP": "If sleep problems affect daily life, especially with sleepwalking, snoring or repeated movements at night.", "1177": "If your child sleepwalks and you feel it is a problem."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Sleep at this age", intro: "What bodies describe as usual between the fifth and 13th birthdays. Ages are given where bodies agree for only part of that time." },
  { id: "routine", theme: "calming", title: "Bedtime routine" },
  { id: "worries", theme: "calming", title: "Worries and trouble getting to sleep" },
  { id: "nights", theme: "calming", title: "Nightmares, night terrors and sleepwalking" },
  { id: "hours", theme: "daynight", title: "How much sleep" },
  { id: "room", theme: "daynight", title: "Daytime, the bedroom and screens before bed" },
  { id: "help", theme: "help", title: "Sleep" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [
  {"section": "help", "kind": "bedwetting", "says": {"NHS": ["nhs-bedwetting"], "AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "RCN": ["rcn-school-age-sleep"], "1177": ["se-1177-sangvatning"], "KH": ["kidshealth-bedwetting"]}},
];

/** This topic, for the age page (themes.ts, and the 5–12 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "sleep", title: "Sleep", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [60, 156];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N3": {"AAP": [null], "RCN": [[60, 144]], "AEP": [null], "1177": [[0, 216]], "KH": [[72, 156]]},
  "F0": {"CPS": [[0, 216]], "RCN": [[60, 144]], "1177": [[0, 216], [72, 96]]},
  "T0": {"RCN": [[60, 144]], "1177": [[0, 216]]},
  "T3": {"RCN": [[60, 144]], "1177": [[0, 216]]},
  "T1": {"CPS": [[0, 216]], "RCN": [[60, 144]], "1177": [[0, 216]]},
  "SW3": {"RCN": [[60, 144]], "1177": [[0, 216]]},
  "SW0": {"RCN": [[60, 144]], "1177": [[0, 216]]},
  "N5": {"AEP": [null], "1177": [[96, 120]]},
  "F8": {"CPS": [[0, 216]], "1177": [[0, 216]]},
  "B1": {"AAP": [[60, 156], null], "RCN": [[60, 144]], "NL": [[120, 204]], "AEP": [null], "1177": [[0, 216]], "HPB": [[84, 156]]},
  "B2": {"AAP": [[60, 156], null], "RCN": [[60, 144]], "NL": [[120, 204]], "HPB": [[84, 156]]},
  "B3": {"AAP": [null], "CPS": [[0, 216]], "RCN": [[36, 228], [60, 144]], "NL": [[120, 204]], "AEP": [null], "1177": [[0, 216]]},
  "B4": {"AAP": [[60, 156], null], "CPS": [[0, 216]], "RCN": [[60, 144]], "NL": [[120, 204]], "AEP": [null], "1177": [[0, 216]]},
  "B5": {"AAP": [null], "RCN": [[60, 144]], "NL": [[120, 204]], "1177": [[0, 216]]},
  "B7": {"AAP": [[60, 156]], "NL": [[120, 204]], "HPB": [[84, 156]]},
  "B8": {"AAP": [null], "CPS": [[0, 216]], "RCN": [[60, 144]], "NL": [[120, 204]]},
  "W0": {"AAP": [null], "RCN": [[60, 144]], "1177": [[0, 216], [72, 96], [72, 156]]},
  "W1": {"AAP": [[60, 132], null], "RCN": [[60, 144]], "HPB": [[84, 156]]},
  "W3": {"AAP": [null], "RCN": [[60, 144]]},
  "W4": {"RCN": [[60, 144]], "1177": [[0, 216], [72, 96]]},
  "W5": {"AEP": [null], "1177": [[0, 216]]},
  "W6": {"AAP": [null], "CPS": [[0, 216]], "RCN": [[60, 144]], "AEP": [null], "1177": [[0, 72], [0, 216]]},
  "W7": {"CPS": [[0, 216]], "1177": [[0, 216]]},
  "W8": {"AAP": [null], "NL": [[120, 204]]},
  "F1": {"CPS": [[0, 216]], "1177": [[0, 216]]},
  "F1d": {"CPS": [[0, 216]], "1177": [[0, 216]]},
  "F5": {"AAP": [null], "RCN": [[36, 228]], "NL": [[120, 204]]},
  "T2b": {"CPS": [[0, 216]], "1177": [[0, 216]]},
  "SW1": {"CPS": [[0, 216]], "1177": [[0, 216]]},
  "SW2": {"CPS": [[0, 216]], "1177": [[0, 216]]},
  "S1": {"AAP": [null], "CPS": [[0, 216]], "1177": [[0, 216]]},
  "S2": {"CPS": [[72, 156]], "RCN": [[60, 144]], "1177": [[72, 156]], "KH": [[72, 156]]},
  "S3": {"AAP": [null], "RCN": [[60, 108], [60, 144]], "HPB": [null]},
  "S4": {"HPB": [null], "KH": [[72, 156]]},
  "S5": {"AAP": [null], "RCN": [[60, 144]], "NL": [[120, 204]]},
  "D0": {"AAP": [null], "CPS": [[0, 216]], "RCN": [[36, 228], [72, 144]], "NL": [[120, 204]], "1177": [[0, 216], [72, 96], [96, 120], [120, 156]], "HPB": [[84, 156]]},
  "D1": {"AAP": [null], "CPS": [[0, 216]], "RCN": [[36, 228], [60, 144], [72, 144]], "1177": [[0, 216]], "HPB": [[84, 156], null]},
  "D2": {"AAP": [null], "RCN": [[36, 228], [60, 144], [72, 144]], "NL": [[120, 204]], "1177": [[0, 216]], "HPB": [[84, 156]]},
  "D3": {"AAP": [null], "RCN": [[60, 144]], "NL": [[120, 204]]},
  "D4": {"AAP": [null], "1177": [[0, 216]]},
  "D5": {"AAP": [null], "RCN": [[60, 144]], "NL": [[120, 204]], "1177": [[0, 216]]},
  "D6": {"AAP": [null], "RCN": [[36, 228]], "NL": [[120, 204]], "1177": [[0, 216]]},
  "D9": {"AAP": [null], "NL": [[120, 204]]},
  "D7": {"AAP": [[60, 132], null], "1177": [[0, 216]]},
  "H5": {"RCN": [[24, 228]], "1177": [[0, 216]]},
  "H1": {"AAP": [null], "CPS": [[0, 216]], "RCN": [[24, 228], [60, 144]], "AEP": [null], "1177": [[0, 216]], "KH": [[72, 156]]},
  "H2": {"AAP": [null], "CPS": [[0, 216]], "RCN": [[60, 144]], "AEP": [null]},
  "H3": {"AAP": [null], "RCN": [[24, 228]]},
  "H8": {"CPS": [[0, 216]], "1177": [[0, 216]]},
  "H9": {"CPS": [[0, 216]], "AEP": [null], "1177": [[0, 216]]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [
  {"point": "D3", "body": "1177", "why": "its page is for another age (små barn (up to about 6, the page's own definition))"},
];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {
  "D3": {"1177": {"spans": [[0, 72]]}},
};
// Points whose agreement holds for only part of 3 to 5 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"T0": {"from": 60, "to": 144, "words": "(agreed for 5 to 11 years)"}, "T3": {"from": 60, "to": 144, "words": "(agreed for 5 to 11 years)"}, "SW3": {"from": 60, "to": 144, "words": "(agreed for 5 to 11 years)"}, "SW0": {"from": 60, "to": 144, "words": "(agreed for 5 to 11 years)"}, "N5": {"from": 96, "to": 120, "words": "(agreed for 8 and 9-year-olds)"}, "B7": {"from": 84, "to": 156, "words": "(agreed for 7 to 12 years)"}, "W3": {"from": 60, "to": 144, "words": "(agreed for 5 to 11 years)"}, "W4": {"from": 60, "to": 144, "words": "(agreed for 5 to 11 years)"}, "W8": {"from": 120, "to": 156, "words": "(agreed for 10 to 12 years)"}, "S2": {"from": 72, "to": 156, "words": "aged 6 to 12"}, "S4": {"from": 72, "to": 156, "words": "(agreed for 6 to 12 years)"}, "D9": {"from": 120, "to": 156, "words": "(agreed for 10 to 12 years)"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aep-miedos-fobias", body: "AEP", flag: "no date shown" },
  { ref: "nji-puber-slapen", body: "NL", flag: "no date shown" },
  { ref: "aep-problemas-sueno", body: "AEP", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 13 Dec 2026; ledger: project files parenting/5-12y/saved-2026-12-13.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [
  { id: "rcn-school-age-sleep", file: "rcn_school-age-sleep.html" },
  { id: "rcn-sleep-relaxation", file: "rcn_sleep-relaxation.html" },
  { id: "rcn-persistent-sleep-problems", file: "rcn_persistent-sleep-problems.html" },
  { id: "rcn-screen-time-6-11", file: "rcn_healthy-screen-time-6-11-years.html" },
  { id: "rcn-morning-routine", file: "rcn_morning-routine-for-school.html" },
  { id: "aap-bedtime-routines-school-age", file: "aap_bedtime-routines-school-age.html" },
  { id: "aap-sleep-and-health", file: "aap_sleep-and-health.html" },
  { id: "aap-back-to-school", file: "aap_back-to-school-tips.html" },
  { id: "aap-ten-tips-school", file: "aap_ten-tips-school-success.html" },
  { id: "aap-5cs-school-age", file: "aap_5cs-school-age.html" },
  { id: "se-1177-utveckling-6-7-ar", file: "1177_barnets-utveckling-6-7-ar.html" },
  { id: "se-1177-utveckling-8-9-ar", file: "1177_barnets-utveckling-8-9-ar.html" },
  { id: "se-1177-utveckling-10-12-ar", file: "1177_barnets-utveckling-10-12-ar.html" },
  { id: "nji-puber-slapen", file: "nji_puber-slapen.html" },
  { id: "aep-problemas-sueno", file: "aep_problemas-sueno.html" },
  { id: "kidshealth-normal-sleep-primary", file: "kidshealth_normal-sleep-primary-school.html" },
  { id: "kidshealth-bedtime-fading", file: "kidshealth_sleep-bedtime-fading.html" },
];
