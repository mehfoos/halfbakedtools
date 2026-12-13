// Being active, 5–12 years (fifth to 13th birthday): what public health and professional bodies advise parents.
// First pass, 13 Dec 2026, by Claude (Opus 5.5, high effort), under the owner's delegation of judgement calls (13 Dec
// 2026). Independent check to follow. Not on any page. Every tick was matched by program to the owner's copy; the
// exact words are in the project file parenting/5-12y/active-5-12y-first-pass-quotes.md. This file is generated:
// change parenting/5-12y/scripts/build_active.py and active_ev.py (project files), not this file.
// Scope: how much activity (minutes a day, intensity, muscle and bone strengthening), sitting less, free play and
// outdoor time, starting and enjoying sport, keeping it fun, sport safety basics, and when to get help. Helmets and
// protective gear are left to the safety topic; nutrition and weight are links only; screen time limits are the
// screens topic. Sections use the Moving theme (retitled "Being active" on this page by the lead) and Play.
// Age rule for this band (brief, 13 Dec 2026): a page counts if its range covers all of 5–12, starts inside the band
// and runs to the 13th birthday or later, or lies wholly inside it; not if it starts before the fifth birthday and
// ends inside the band. "a to b years" = [12a, 12(b+1)) months. A page with no age counts as "no age given"; a section
// with its own age heading, or a line that states its own age, takes that age. Safeguard for wide bands (owner's
// decision, 6 Dec 2026): SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Bodies: the NHS, the American Academy of Pediatrics, the Canadian Paediatric Society, Raising Children Network,
// the Netherlands Youth Institute, the Spanish Paediatric Association, Sweden's 1177, Brazil's Ministry of Health,
// Singapore's HPB, UNICEF, KidsHealth NZ (its own sentences only; every line used is its own by kh_repeats.py), the
// World Health Organization's 2020 guideline (5 to 17 years) and Taiwan's HPA.
// Calls (for ../DECISIONS.md; detail in the quotes file): Raising Children Network's Australian-guidelines lines are
// read by their own age (5 to 18); its 3-11 page counts only for that line. The AAP's two sports pages (2009, from an
// AAP book) are flagged as older than 10 years. The CPS "ready for sports" age chart is not used (its cells can't be
// tied to ages in the text copy). PA1 (at least an hour of moderate to vigorous activity) has the AAP's lower "30 to
// 60 minutes" in its note, not "Bodies differ". RP2, SF1, SF2 and SF3 are safety-related. No "Bodies differ" point.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "AAP" | "CPS" | "RCN" | "NL" | "AEP" | "1177"
  | "BR" | "HPB" | "UNICEF" | "KH" | "WHO" | "HPA";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-physical-activity-5-18", "nhs-hf-activities"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-activity-benefits", "aap-sports-goals-gradeschool", "aap-sports-performance-school-age", "aap-sleep-hours", "aap-family-media-plan", "aap-5cs-school-age", "aap-ten-tips-school", "aap-safety-8-years", "aap-safety-10-years"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-risky-play", "cps-physical-activity-children-youth", "cps-physical-activity-school-age", "cps-ready-for-sports"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-activity-5-8", "rcn-school-children-at-play", "rcn-screen-time-activity", "rcn-screen-time-6-11", "rcn-going-out-independently", "rcn-screen-time-sleep"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-goede-schermtijd", "nji-kind-6-12-motoriek", "nji-kind-6-12-spel", "nji-puber-slapen", "nji-kind-6-10-media"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-6-11-pantallas"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["1177-barn-och-skarmar", "se-1177-barns-somn", "se-1177-somnbesvar", "se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar", "se-1177-rora-pa-sig"] },
  { code: "BR", name: "Ministry of Health (Ministério da Saúde)", country: "Brazil", refs: ["br-caderneta-crianca-7ed"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-abcs-screen-time", "hpb-kickstart-exercise", "hpb-fitness-fun-for-kids", "hpb-weekend-activities"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-safe-online"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-screen-time-tips"] },
  { code: "WHO", name: "World Health Organization", country: "International", refs: ["who-pa-sedentary-2020"] },
  { code: "HPA", name: "Health Promotion Administration", country: "Taiwan", refs: ["hpa-child-health-handbook-2026"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "AEP", "1177", "BR", "HPA"];

export type Section = "normal" | "much" | "sitting" | "encourage" | "sport" | "safe" | "play" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/5-12y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N2", "section": "normal", "text": "Being active improves your child's health and fitness.", "says": {"NHS": ["nhs-hf-activities"], "AAP": ["aap-activity-benefits"], "CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-activity-5-8"], "1177": ["se-1177-rora-pa-sig"], "HPB": ["hpb-kickstart-exercise"], "KH": ["kidshealth-screen-time-tips"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"NHS": "no age given", "CPS": "no age given", "RCN": "5-8 years", "HPB": "no age given"}, "detail": {"NHS": "It strengthens muscles and bones.", "AAP": "It strengthens the heart and can help protect against heart disease later in life.", "RCN": "It strengthens bones, muscles, heart and lungs, and improves coordination and balance."}},
  {"id": "N4", "section": "normal", "text": "Being active helps your child feel good.", "says": {"NHS": ["nhs-hf-activities"], "AAP": ["aap-activity-benefits"], "CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-activity-5-8"], "NL": ["nji-kind-6-12-motoriek"], "1177": ["1177-barn-och-skarmar", "se-1177-rora-pa-sig"], "HPB": ["hpb-kickstart-exercise", "hpb-fitness-fun-for-kids"]}, "range": {"NHS": "no age given", "CPS": "no age given", "RCN": "5-8 years", "NL": "Kind (6-12 jaar)", "HPB": "no age given"}, "detail": {"AAP": "It helps relieve stress.", "RCN": "It helps children relax and manage their emotions."}},
  {"id": "N6", "section": "normal", "text": "Being active can help build your child's self-confidence.", "says": {"NHS": ["nhs-hf-activities"], "CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-activity-5-8"], "NL": ["nji-kind-6-12-motoriek"], "1177": ["se-1177-rora-pa-sig"]}, "range": {"NHS": "no age given", "CPS": "no age given", "RCN": "5-8 years", "NL": "Kind (6-12 jaar)"}},
  {"id": "N3", "section": "normal", "text": "Being active helps your child concentrate and do well at school.", "says": {"NHS": ["nhs-hf-activities"], "AAP": ["aap-activity-benefits"], "CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-activity-5-8"], "1177": ["se-1177-rora-pa-sig"], "HPB": ["hpb-kickstart-exercise"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"NHS": "no age given", "CPS": "no age given", "RCN": "5-8 years", "HPB": "no age given"}},
  {"id": "N5", "section": "normal", "text": "Being active during the day helps your child sleep.", "says": {"AAP": ["aap-sleep-hours"], "RCN": ["rcn-activity-5-8", "rcn-screen-time-sleep"], "NL": ["nji-puber-slapen"], "1177": ["se-1177-barns-somn"]}, "range": {"AAP": "no age given", "NL": "Puber (10-16)"}},
  {"id": "N8", "section": "normal", "text": "Being active from a young age helps children build habits that last.", "says": {"AAP": ["aap-activity-benefits"], "CPS": ["cps-physical-activity-children-youth"], "NL": ["nji-kind-6-12-motoriek"], "1177": ["se-1177-rora-pa-sig"]}, "range": {"CPS": "no age given", "NL": "Kind (6-12 jaar)"}},
  {"id": "NM", "section": "normal", "text": "Children learn movement skills at different speeds, and some are quicker or more skilled than others (agreed for 6 to 12 years).", "says": {"CPS": ["cps-physical-activity-children-youth", "cps-ready-for-sports"], "NL": ["nji-kind-6-12-motoriek"], "1177": ["se-1177-utveckling-8-9-ar"]}, "range": {"CPS": "no age given", "NL": "Kind (6-12 jaar)", "1177": "8-9 år"}, "detail": {"CPS": "At 10 to 12, size, strength and maturity vary widely, as children reach puberty at different times."}},
  {"id": "PA0", "section": "much", "text": "Your child needs to be physically active every day.", "says": {"NHS": ["nhs-hf-activities"], "AAP": ["aap-activity-benefits"], "CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-activity-5-8"], "NL": ["nji-kind-6-12-motoriek"], "1177": ["se-1177-barns-somn", "se-1177-rora-pa-sig"], "HPB": ["hpb-fitness-fun-for-kids"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"NHS": "no age given", "CPS": "no age given", "RCN": "5-8 years", "NL": "Kind (6-12 jaar)", "HPB": "no age given"}},
  {"id": "PA1", "section": "much", "text": "Aim for at least an hour a day of moderate to vigorous activity, the kind that makes your child breathe faster.", "says": {"NHS": ["nhs-physical-activity-5-18"], "CPS": ["cps-physical-activity-children-youth", "cps-physical-activity-school-age"], "RCN": ["rcn-activity-5-8", "rcn-screen-time-activity", "rcn-screen-time-6-11"], "1177": ["se-1177-rora-pa-sig"], "HPB": ["hpb-kickstart-exercise"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"1177": "Barn och unga mellan 6-17 år"}, "detail": {"NHS": "An average of at least 60 minutes a day across the week.", "CPS": "At least 60 minutes every day, things that make their heart beat faster.", "RCN": "At least an hour every day, plus several hours of light activity (Australian guidelines).", "1177": "An average of at least 60 minutes a day, from age 6.", "HPB": "At least 180 minutes of activity a day, of which at least 60 minutes moderate to vigorous.", "WHO": "An average of at least 60 minutes a day across the week, mostly aerobic."}, "note": "The AAP gives a lower figure: a minimum of 30 to 60 minutes a day."},
  {"id": "PA2", "section": "much", "text": "Activity can be spread through the day in shorter bursts.", "says": {"NHS": ["nhs-physical-activity-5-18"], "AAP": ["aap-activity-benefits"], "RCN": ["rcn-activity-5-8"], "HPB": ["hpb-kickstart-exercise"]}, "range": {"HPB": "no age given"}},
  {"id": "PA3", "section": "much", "text": "Include activities that strengthen muscles and bones, such as jumping, climbing or gymnastics.", "says": {"NHS": ["nhs-physical-activity-5-18"], "CPS": ["cps-physical-activity-children-youth", "cps-physical-activity-school-age"], "RCN": ["rcn-activity-5-8"], "1177": ["se-1177-rora-pa-sig"], "HPB": ["hpb-kickstart-exercise"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"1177": "Barn och unga mellan 6-17 år", "HPB": "no age given"}, "detail": {"NHS": "Every week.", "CPS": "On at least 3 days a week, along with vigorous activity.", "RCN": "On at least 3 days a week, along with vigorous activity.", "1177": "On at least 3 days a week, activity that makes them out of breath and sweaty and strengthens muscles and bones.", "WHO": "On at least 3 days a week, along with vigorous activity."}},
  {"id": "PA5", "section": "much", "text": "Every bit of activity counts: some is better than none.", "says": {"RCN": ["rcn-activity-5-8"], "1177": ["se-1177-utveckling-8-9-ar", "se-1177-rora-pa-sig"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"1177": "Barn och unga mellan 6-17 år"}, "detail": {"1177": "Said for children who can't move much, for example because of a long-term illness or disability."}},
  {"id": "PA6", "section": "much", "text": "Everyday activity counts, such as walking or cycling to school.", "says": {"NHS": ["nhs-physical-activity-5-18", "nhs-hf-activities"], "CPS": ["cps-physical-activity-children-youth", "cps-physical-activity-school-age"], "RCN": ["rcn-activity-5-8", "rcn-going-out-independently"], "NL": ["nji-kind-6-12-motoriek"], "1177": ["se-1177-rora-pa-sig"], "HPB": ["hpb-fitness-fun-for-kids"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"CPS": "no age given", "RCN": "5-11 years", "NL": "Kind (6-12 jaar)", "1177": "Barn och unga mellan 6-17 år", "HPB": "no age given"}},
  {"id": "SD0", "section": "sitting", "text": "Cut down the time your child spends sitting or lying around.", "says": {"NHS": ["nhs-physical-activity-5-18"], "CPS": ["cps-physical-activity-children-youth", "cps-physical-activity-school-age"], "RCN": ["rcn-activity-5-8"], "NL": ["nji-puber-slapen"], "1177": ["1177-barn-och-skarmar", "se-1177-rora-pa-sig"], "KH": ["kidshealth-screen-time-tips"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"CPS": "no age given", "NL": "Puber (10-16)"}},
  {"id": "SD1", "section": "sitting", "text": "Break up long spells of sitting by getting up and moving.", "says": {"NHS": ["nhs-physical-activity-5-18"], "CPS": ["cps-physical-activity-school-age"], "RCN": ["rcn-activity-5-8"], "1177": ["se-1177-utveckling-8-9-ar", "se-1177-rora-pa-sig"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"CPS": "no age given", "RCN": "5-8 years"}},
  {"id": "SD2", "section": "sitting", "text": "Make sure screen time doesn't crowd out time for being active and playing outdoors.", "says": {"AAP": ["aap-family-media-plan", "aap-5cs-school-age"], "CPS": ["cps-physical-activity-school-age"], "RCN": ["rcn-activity-5-8", "rcn-screen-time-6-11"], "NL": ["nji-goede-schermtijd", "nji-kind-6-10-media"], "AEP": ["aep-6-11-pantallas"], "1177": ["1177-barn-och-skarmar", "se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "HPB": ["hpb-abcs-screen-time"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "5-8 years; 6-11 years", "NL": "Kind (6-12 jaar)", "AEP": "6 a 11 años", "HPB": "no age given"}},
  {"id": "SD3", "section": "sitting", "text": "Screens can also help get your child moving, for example with exercise videos and active games.", "says": {"RCN": ["rcn-activity-5-8"], "1177": ["se-1177-rora-pa-sig"], "UNICEF": ["unicef-safe-online"]}, "range": {"RCN": "5-8 years", "UNICEF": "no age given"}},
  {"id": "EN0", "section": "encourage", "text": "Encourage your child to be active in their free time.", "says": {"AAP": ["aap-ten-tips-school"], "NL": ["nji-goede-schermtijd"], "1177": ["1177-barn-och-skarmar"]}, "range": {"AAP": "no age given", "NL": "Kind (6-12 jaar)"}},
  {"id": "EN3", "section": "encourage", "text": "Help your child find activities they enjoy.", "says": {"AAP": ["aap-sports-goals-gradeschool"], "CPS": ["cps-ready-for-sports"], "RCN": ["rcn-activity-5-8"], "NL": ["nji-kind-6-12-motoriek", "nji-kind-6-12-spel"], "1177": ["1177-barn-och-skarmar"], "BR": ["br-caderneta-crianca-7ed"], "HPB": ["hpb-fitness-fun-for-kids", "hpb-weekend-activities"]}, "range": {"CPS": "no age given", "RCN": "5-8 years", "NL": "Kind (6-12 jaar)", "BR": "6 a 9 anos", "HPB": "no age given"}},
  {"id": "EN1", "section": "encourage", "text": "Be active together as a family.", "says": {"NHS": ["nhs-hf-activities"], "AAP": ["aap-activity-benefits"], "CPS": ["cps-physical-activity-children-youth"], "RCN": ["rcn-activity-5-8", "rcn-school-children-at-play"], "NL": ["nji-kind-6-12-motoriek"], "1177": ["1177-barn-och-skarmar", "se-1177-utveckling-8-9-ar"], "HPB": ["hpb-kickstart-exercise", "hpb-fitness-fun-for-kids", "hpb-weekend-activities"]}, "range": {"NHS": "no age given", "CPS": "no age given", "RCN": "5-8 years", "NL": "Kind (6-12 jaar)", "HPB": "no age given"}},
  {"id": "EN2", "section": "encourage", "text": "Be a good role model: your child learns from what you do.", "says": {"CPS": ["cps-physical-activity-children-youth"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-kickstart-exercise", "hpb-fitness-fun-for-kids"]}, "range": {"CPS": "no age given", "HPB": "no age given"}},
  {"id": "EN4", "section": "encourage", "text": "Keep activities fun.", "says": {"AAP": ["aap-activity-benefits"], "CPS": ["cps-physical-activity-children-youth", "cps-ready-for-sports"], "1177": ["se-1177-rora-pa-sig"], "HPB": ["hpb-fitness-fun-for-kids"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"CPS": "no age given", "1177": "Barn och unga mellan 6-17 år", "HPB": "no age given"}},
  {"id": "SP1", "section": "sport", "text": "Organised sport can be a good and fun way for your child to be active.", "says": {"NHS": ["nhs-hf-activities"], "AAP": ["aap-sports-goals-gradeschool"], "CPS": ["cps-physical-activity-children-youth", "cps-ready-for-sports"], "RCN": ["rcn-activity-5-8"], "1177": ["se-1177-utveckling-6-7-ar"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"NHS": "no age given", "CPS": "no age given", "RCN": "5-8 years", "1177": "6-7 år", "BR": "6 a 9 anos"}, "detail": {"CPS": "Most children have the skills to play organised sport from about age 6; at 10 to 12, most are ready for team sports that focus on skills, equal play and fun.", "RCN": "Many children are ready for organised sport in their primary school years."}},
  {"id": "SP2", "section": "sport", "text": "Let your child try a range of different sports and activities.", "says": {"NHS": ["nhs-physical-activity-5-18"], "AAP": ["aap-sports-goals-gradeschool"], "CPS": ["cps-ready-for-sports"], "1177": ["se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "HPB": ["hpb-kickstart-exercise", "hpb-fitness-fun-for-kids"], "KH": ["kidshealth-screen-time-tips"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"CPS": "no age given", "1177": "8-9 år; 10-12 år", "HPB": "no age given"}},
  {"id": "SP3", "section": "sport", "text": "At this age, sport should be about fun and learning skills, not winning.", "says": {"AAP": ["aap-sports-goals-gradeschool"], "CPS": ["cps-physical-activity-children-youth"], "NL": ["nji-kind-6-12-spel"], "1177": ["se-1177-rora-pa-sig"]}, "range": {"NL": "Kind (6-12 jaar)", "1177": "Barn och unga mellan 6-17 år"}, "detail": {"NL": "Playing games together helps your child learn that it's about having a good time, not only winning."}},
  {"id": "SP5", "section": "sport", "text": "Keep sports instructions short and simple (agreed for 6 to 9 years).", "says": {"AAP": ["aap-sports-performance-school-age"], "CPS": ["cps-physical-activity-children-youth"]}, "range": {"AAP": "6- to 9-year-olds", "CPS": "Children (5-9 years)"}, "detail": {"AAP": "Attention spans are still short; teach in short visual and spoken steps.", "CPS": "Short instruction times, flexible rules and free time in practices."}},
  {"id": "SP4", "section": "sport", "text": "Look for versions of sports adapted for children.", "says": {"AAP": ["aap-sports-goals-gradeschool"], "CPS": ["cps-physical-activity-children-youth", "cps-ready-for-sports"], "RCN": ["rcn-activity-5-8"]}, "range": {"CPS": "no age given", "RCN": "5-8 years"}, "detail": {"AAP": "For example, youth leagues matched by age, size and physical maturity.", "CPS": "For example, smaller equipment, shorter games and practices, and changing positions often.", "RCN": "Modified sports have different rules and equipment, such as a softer ball or a smaller field."}},
  {"id": "SP8", "section": "sport", "text": "Organised sport is only one part of being active; everyday activity matters too.", "says": {"CPS": ["cps-physical-activity-children-youth"], "HPB": ["hpb-fitness-fun-for-kids"]}, "range": {"CPS": "no age given", "HPB": "no age given"}},
  {"id": "SP7", "section": "sport", "text": "Don't fill your child's week with too many organised activities.", "says": {"AAP": ["aap-sleep-hours"], "RCN": ["rcn-school-children-at-play"], "NL": ["nji-kind-6-12-spel"], "1177": ["se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"AAP": "no age given", "RCN": "5-8 years", "NL": "Kind (6-12 jaar)", "1177": "8-9 år; 10-12 år", "BR": "6 a 9 anos"}, "detail": {"RCN": "1 or 2 structured after-school activities are usually enough."}},
  {"id": "SF3", "section": "safe", "text": "Start new activities gently and build up bit by bit.", "says": {"NHS": ["nhs-physical-activity-5-18"], "WHO": ["who-pa-sedentary-2020"]}, "safety": true},
  {"id": "ST2", "section": "safe", "text": "Strength training, for example with weights or at a gym, is fine with proper guidance (agreed for 10 to 12 years).", "says": {"CPS": ["cps-physical-activity-children-youth"], "1177": ["se-1177-rora-pa-sig"]}, "range": {"CPS": "Children (10-12 years)", "1177": "Barn och unga mellan 6-17 år"}, "detail": {"CPS": "With lighter weights and proper supervision.", "1177": "Get instruction before training alone at a gym."}},
  {"id": "SF2", "section": "safe", "text": "Choose sport and exercise that suits your child's age and ability.", "says": {"NHS": ["nhs-physical-activity-5-18"], "AAP": ["aap-safety-8-years", "aap-safety-10-years"], "CPS": ["cps-physical-activity-children-youth"], "WHO": ["who-pa-sedentary-2020"]}, "safety": true, "range": {"AAP": "age 8; age 10", "CPS": "no age given"}, "detail": {"AAP": "Ask your doctor which sports are right for your child."}},
  {"id": "PL1", "section": "play", "text": "Make sure your child has plenty of time for free play.", "says": {"CPS": ["cps-physical-activity-children-youth", "cps-risky-play"], "RCN": ["rcn-school-children-at-play"], "NL": ["nji-kind-6-12-spel"], "1177": ["se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"CPS": "no age given", "RCN": "5-8 years", "NL": "Kind (6-12 jaar)", "1177": "6-7 år; 8-9 år", "BR": "6 a 9 anos"}},
  {"id": "PL2", "section": "play", "text": "Encourage your child to spend time playing and being active outdoors.", "says": {"NL": ["nji-kind-6-12-spel", "nji-puber-slapen"], "1177": ["se-1177-barns-somn", "se-1177-somnbesvar"], "HPB": ["hpb-kickstart-exercise", "hpb-weekend-activities"], "HPA": ["hpa-child-health-handbook-2026"]}, "range": {"NL": "Kind (6-12 jaar)", "HPA": "no age given"}, "detail": {"NL": "2 hours outdoors every day (its page for 10 to 16 years).", "1177": "At least an hour every day.", "HPB": "Daily outdoor activity.", "HPA": "For eye health, at least 2 to 3 hours of daytime outdoor activity a day."}},
  {"id": "RP1", "section": "play", "text": "Some risk in play, such as climbing high or going fast, is good for your child's development.", "says": {"CPS": ["cps-risky-play"], "RCN": ["rcn-school-children-at-play"], "NL": ["nji-kind-6-12-spel"]}, "range": {"CPS": "no age given", "RCN": "5-8 years", "NL": "Kind (6-12 jaar)"}},
  {"id": "RP2", "section": "play", "text": "Protect your child from serious dangers in play, and step in when play becomes dangerous.", "says": {"CPS": ["cps-risky-play"], "NL": ["nji-kind-6-12-motoriek", "nji-kind-6-12-spel"]}, "safety": true, "range": {"CPS": "no age given", "NL": "Kind (6-12 jaar)"}},
  {"id": "HL1", "section": "help", "text": "If you're worried about your child's development, including how they move, talk to the school health service or your doctor (agreed for 6 to 12 years).", "says": {"NL": ["nji-kind-6-12-motoriek"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"]}, "range": {"NL": "Kind (6-12 jaar)"}},
  {"id": "HL0b", "section": "help", "text": "If your child finds some movements hard, practising them step by step can help (agreed for 8 and 9-year-olds).", "says": {"NL": ["nji-kind-6-12-motoriek"], "1177": ["se-1177-utveckling-8-9-ar"]}, "range": {"NL": "Kind (6-12 jaar)", "1177": "8-9 år"}},
  {"id": "SF1", "section": "help", "text": "If your child has a health condition, talk to their doctor about exercise before they start.", "says": {"NHS": ["nhs-physical-activity-5-18"], "CPS": ["cps-physical-activity-children-youth"]}, "safety": true, "range": {"CPS": "no age given"}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Being active at this age", intro: "What bodies say activity does for children between the fifth and 13th birthdays. Ages are given where bodies agree for only part of that time." },
  { id: "much", theme: "moving", title: "How much activity" },
  { id: "sitting", theme: "moving", title: "Sitting less, and screens" },
  { id: "encourage", theme: "moving", title: "Helping your child be active" },
  { id: "sport", theme: "moving", title: "Starting and enjoying sport" },
  { id: "safe", theme: "moving", title: "Exercising safely" },
  { id: "play", theme: "play", title: "Free play and time outdoors" },
  { id: "help", theme: "help", title: "Being active" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 5–12 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "active", title: "Being active", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [60, 156];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N2": {"NHS": [null], "AAP": [[60, 156]], "CPS": [null], "RCN": [[60, 108]], "1177": [[0, 216]], "HPB": [null], "KH": [[0, 216]], "WHO": [[60, 216]]},
  "N4": {"NHS": [null], "AAP": [[60, 156]], "CPS": [null], "RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[0, 216]], "HPB": [null]},
  "N6": {"NHS": [null], "CPS": [null], "RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[0, 216]]},
  "N3": {"NHS": [null], "AAP": [[60, 156]], "CPS": [null], "RCN": [[60, 108]], "1177": [[0, 216]], "HPB": [null], "WHO": [[60, 216]]},
  "N5": {"AAP": [null], "RCN": [[36, 228], [60, 108]], "NL": [[120, 204]], "1177": [[0, 216]]},
  "N8": {"AAP": [[60, 156]], "CPS": [null], "NL": [[72, 156]], "1177": [[0, 216]]},
  "NM": {"CPS": [[120, 156], null], "NL": [[72, 156]], "1177": [[96, 120]]},
  "PA0": {"NHS": [null], "AAP": [[60, 156]], "CPS": [null], "RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[0, 216]], "HPB": [null], "KH": [[0, 216]]},
  "PA1": {"NHS": [[60, 216]], "CPS": [[60, 120], [120, 156], null], "RCN": [[60, 216], [72, 144]], "1177": [[72, 216]], "HPB": [[60, 216]], "WHO": [[60, 216]]},
  "PA2": {"NHS": [[60, 216]], "AAP": [[60, 156]], "RCN": [[60, 216]], "HPB": [null]},
  "PA3": {"NHS": [[60, 216]], "CPS": [[60, 120], [120, 156], null], "RCN": [[60, 216]], "1177": [[72, 216]], "HPB": [null], "WHO": [[60, 216]]},
  "PA5": {"RCN": [[60, 216]], "1177": [[72, 216], [96, 120]], "WHO": [[60, 216]]},
  "PA6": {"NHS": [[60, 216], null], "CPS": [null], "RCN": [[60, 108], [60, 144]], "NL": [[72, 156]], "1177": [[72, 216]], "HPB": [null], "WHO": [[60, 216]]},
  "SD0": {"NHS": [[60, 216]], "CPS": [null], "RCN": [[60, 216]], "NL": [[120, 204]], "1177": [[0, 216]], "KH": [[0, 216]], "WHO": [[60, 216]]},
  "SD1": {"NHS": [[60, 216]], "CPS": [null], "RCN": [[60, 108]], "1177": [[0, 216], [96, 120]], "KH": [[0, 216]]},
  "SD2": {"AAP": [[60, 132], null], "CPS": [null], "RCN": [[60, 108], [72, 144]], "NL": [[72, 132], [72, 156]], "AEP": [[72, 144]], "1177": [[0, 216], [60, 84], [72, 96], [72, 156], [96, 120], [120, 156]], "HPB": [null], "KH": [[0, 216]]},
  "SD3": {"RCN": [[60, 108]], "1177": [[0, 216]], "UNICEF": [null]},
  "EN0": {"AAP": [null], "NL": [[72, 156]], "1177": [[0, 216]]},
  "EN3": {"AAP": [[60, 156]], "CPS": [null], "RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[0, 216]], "BR": [[72, 120]], "HPB": [null]},
  "EN1": {"NHS": [null], "AAP": [[60, 156]], "CPS": [null], "RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[0, 216], [96, 120]], "HPB": [null]},
  "EN2": {"CPS": [null], "1177": [[0, 216]], "HPB": [null]},
  "EN4": {"AAP": [[60, 156]], "CPS": [null], "1177": [[72, 216]], "HPB": [null], "WHO": [[60, 216]]},
  "SP1": {"NHS": [null], "AAP": [[60, 156]], "CPS": [[120, 156], null], "RCN": [[60, 108]], "1177": [[72, 96]], "BR": [[72, 120]]},
  "SP2": {"NHS": [[60, 216]], "AAP": [[60, 156]], "CPS": [null], "1177": [[96, 120], [120, 156]], "HPB": [[84, 120], [120, 156], null], "KH": [[0, 216]], "WHO": [[60, 216]]},
  "SP3": {"AAP": [[60, 156]], "CPS": [[60, 120], [120, 156]], "NL": [[72, 156]], "1177": [[72, 216]]},
  "SP5": {"AAP": [[72, 120]], "CPS": [[60, 120]]},
  "SP4": {"AAP": [[60, 156]], "CPS": [[60, 120], null], "RCN": [[60, 108]]},
  "SP8": {"CPS": [null], "HPB": [null]},
  "SP7": {"AAP": [null], "RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[96, 120], [120, 156]], "BR": [[72, 120]]},
  "SF3": {"NHS": [[60, 216]], "WHO": [[60, 216]]},
  "ST2": {"CPS": [[120, 156]], "1177": [[72, 216]]},
  "SF2": {"NHS": [[60, 216]], "AAP": [[96, 108], [120, 132]], "CPS": [null], "WHO": [[60, 216]]},
  "PL1": {"CPS": [null], "RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[72, 96], [96, 120]], "BR": [[72, 120]]},
  "PL2": {"NL": [[72, 156], [120, 204]], "1177": [[0, 216]], "HPB": [[36, 216], null], "HPA": [null]},
  "RP1": {"CPS": [null], "RCN": [[60, 108]], "NL": [[72, 156]]},
  "RP2": {"CPS": [null], "NL": [[72, 156]]},
  "HL1": {"NL": [[72, 156]], "1177": [[60, 84], [72, 96], [96, 120], [120, 156]]},
  "HL0b": {"NL": [[72, 156]], "1177": [[96, 120]]},
  "SF1": {"NHS": [[60, 216]], "CPS": [null]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [

];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {

};
// Points whose agreement holds for only part of 3 to 5 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"NM": {"from": 72, "to": 156, "words": "(agreed for 6 to 12 years)"}, "SP5": {"from": 72, "to": 120, "words": "(agreed for 6 to 9 years)"}, "ST2": {"from": 120, "to": 156, "words": "(agreed for 10 to 12 years)"}, "HL1": {"from": 72, "to": 156, "words": "(agreed for 6 to 12 years)"}, "HL0b": {"from": 96, "to": 120, "words": "(agreed for 8 and 9-year-olds)"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aap-sports-goals-gradeschool", body: "AAP", flag: "last Updated 11/16/2009: older than 10 years" },
  { ref: "aap-sports-performance-school-age", body: "AAP", flag: "last Updated 11/2/2009: older than 10 years" },
  { ref: "aap-safety-8-years", body: "AAP", flag: "last Updated 4/8/2013: older than 10 years" },
  { ref: "aap-safety-10-years", body: "AAP", flag: "last Updated 4/8/2013: older than 10 years" },
  { ref: "nji-goede-schermtijd", body: "NL", flag: "no date shown" },
  { ref: "nhs-hf-activities", body: "NHS", flag: "no date shown" },
  { ref: "nji-kind-6-12-motoriek", body: "NL", flag: "no date shown" },
  { ref: "nji-kind-6-12-spel", body: "NL", flag: "no date shown" },
  { ref: "nji-puber-slapen", body: "NL", flag: "no date shown" },
  { ref: "nji-kind-6-10-media", body: "NL", flag: "no date shown" },
  { ref: "unicef-safe-online", body: "UNICEF", flag: "no date shown" },
  { ref: "aep-6-11-pantallas", body: "AEP", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 13 Dec 2026; ledger: project files parenting/5-12y/saved-2026-12-13.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [
  { id: "rcn-activity-5-8", file: "rcn_activity-for-school-children.html" },
  { id: "rcn-school-children-at-play", file: "rcn_school-children-at-play.html" },
  { id: "rcn-screen-time-activity", file: "rcn_screen-time-physical-activity.html" },
  { id: "rcn-screen-time-6-11", file: "rcn_healthy-screen-time-6-11-years.html" },
  { id: "rcn-going-out-independently", file: "rcn_going-out-independently-children.html" },
  { id: "aap-activity-benefits", file: "aap_physical-activity-benefits.html" },
  { id: "aap-sports-goals-gradeschool", file: "aap_sports-goals-gradeschoolers.html" },
  { id: "aap-sports-performance-school-age", file: "aap_sports-performance-school-age.html" },
  { id: "aap-family-media-plan", file: "aap_family-media-plan-howto.html" },
  { id: "aap-5cs-school-age", file: "aap_5cs-school-age.html" },
  { id: "aap-ten-tips-school", file: "aap_ten-tips-school-success.html" },
  { id: "aap-safety-8-years", file: "aap_safety-8-years.html" },
  { id: "aap-safety-10-years", file: "aap_safety-10-years.html" },
  { id: "cps-physical-activity-children-youth", file: "cps_physical-activity-children-youth.html" },
  { id: "cps-physical-activity-school-age", file: "cps_physical-activity-school-age.html" },
  { id: "cps-ready-for-sports", file: "cps_ready-for-sports.html" },
  { id: "se-1177-utveckling-5-6-ar", file: "1177_barnets-utveckling-5-6-ar.html" },
  { id: "se-1177-utveckling-6-7-ar", file: "1177_barnets-utveckling-6-7-ar.html" },
  { id: "se-1177-utveckling-8-9-ar", file: "1177_barnets-utveckling-8-9-ar.html" },
  { id: "se-1177-utveckling-10-12-ar", file: "1177_barnets-utveckling-10-12-ar.html" },
  { id: "nhs-physical-activity-5-18", file: "nhs_physical-activity-5-18.html" },
  { id: "nhs-hf-activities", file: "nhs_hf-activities.html" },
  { id: "nji-kind-6-12-motoriek", file: "nji_kind-6-12-motoriek.html" },
  { id: "nji-kind-6-12-spel", file: "nji_kind-6-12-spel.html" },
  { id: "nji-puber-slapen", file: "nji_puber-slapen.html" },
  { id: "nji-kind-6-10-media", file: "nji_kind-6-10-media.html" },
  { id: "unicef-safe-online", file: "unicef_safe-online.html" },
  { id: "aep-6-11-pantallas", file: "aep_6-11-pantallas.html" },
  { id: "kidshealth-screen-time-tips", file: "kidshealth_screen-time-tips.html" },
  { id: "se-1177-rora-pa-sig", file: "1177_barn-rora-pa-sig.html" },
  { id: "who-pa-sedentary-2020", file: "who_physical-activity-sedentary-2020.pdf" },
  { id: "hpb-kickstart-exercise", file: "hpb_kickstart-exercise.html" },
  { id: "hpb-fitness-fun-for-kids", file: "hpb_fitness-fun-for-kids.html" },
  { id: "hpb-weekend-activities", file: "hpb_weekend-activities.html" },
];
