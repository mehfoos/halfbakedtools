// Screens and online safety, 5–12 years (fifth to 13th birthday): what public health and professional bodies advise.
// First pass, 13 Dec 2026, by Claude (Opus 5.5, high effort), under the owner's delegation of judgement calls (13 Dec
// 2026). Second pass (late pages), 13 Dec 2026, by Claude (Opus 5.5): adds the pages saved after the first pass (CPS,
// AEP, KidsHealth NZ, NJi, HPB, UNICEF, WHO). On the 5–12 years page (web/age-5-12y.ts). Every tick was matched by program to the owner's copy; the
// exact words are in the project file parenting/5-12y/screens-5-12y-first-pass-quotes.md. This file is generated:
// change parenting/5-12y/scripts/build_screens.py and screens_ev.py (project files), not this file.
// Independent check by a separate session (Opus 5.5, 13 Dec 2026; checks/screens-5-12y-independent-check.md), applied
// the same day, with the lead's calls of 13 Dec 2026 (CALLS.md 9 and 10):
// F1 applied: UNICEF off H3 (its line is general advice; in the note); H3 is 1177's alone (safety-related).
// F2 applied: CPS and UNICEF added to P5, which now holds for the whole band (no age in the text).
// F3 applied: new point O14 (don't share passwords, even with friends: CPS, UNICEF, AEP; safety-related).
// F4 applied: new point R10 (find out how your child's school uses screens: KidsHealth NZ, CPS, UNICEF).
// F5 applied (recommended fix): HPB's "Untangle From The Web" is about teenagers and isn't counted; O9 is now RCN and
//   CPS, for 6 to 8 years; HPB leaves B1 and H1 (labels unchanged).
// F6 applied: P1 is not safety-related and states its age (agreed for 6 to 11 years).
// F7 applied: B2 counts the AAP's sleep-hours line in place of "put devices away at bedtime"; KidsHealth NZ's
//   bedroom-use line is off B2 (it is counted on B1).
// F8 applied: 1177 and the AAP added to C9 (6 bodies). CPS's "be present and engaged" (a possible seventh) not added:
//   it is counted on C4 and is about using screens together.
// F9 applied: 1177 (5-6, 6-7, and the same sentence on 8-9) and HPB's no-age intro added to N6 (4 bodies).
// F10 applied: HPB's "What Every Parent Should Know About Screen Time" is for young children and isn't counted (HPB
//   keeps T1, T7, O7, C9 and T4 from its other pages).
// F11 not applied: NJi's "Kleuters en basisschoolleeftijd" examples stay out; the reason is corrected (the heading
//   prints no end age and its 60 minutes matches the Dutch guideline for 4 to 8); left for the owner.
// F12 applied: N5 reworded to the shared claim (neck strain). F13 applied: R4 reworded; "as your child grows" is the
//   AAP's detail. F14 applied: KidsHealth NZ detail without "(it reads as from 6)"; NJi detail adds the Dutch
//   guideline's figures; CPS detail adds its school-age page's 2 hours (cps-physical-activity-school-age, the id in
//   active_ev.py). F15: no change needed. F16 applied: RCN 9-11's advice line added on O11.
// CALLS.md 10: Taiwan's handbook is out of this band: HPA's ticks on T1, T4 and T5 are removed and HPA is no longer a
//   body here; T5 now holds for 6 to 12 years and says so. CALLS.md 9 (NJi "puber" pages = 12 to 18): no NJi puber
//   page or section is used here, so nothing changes.
// Scope: how much screen time, balancing screens with sleep and activity, family rules and media plans, what to watch
// and play, screens in bedrooms (screens before bed are in the sleep topic), your own screen use, phones and social
// media, online safety, and when to get help. Cyberbullying is left to the friends topic.
// Age rule for this band (brief, 13 Dec 2026): a page counts if its range covers all of 5–12, starts inside the band
// and runs to the 13th birthday or later, or lies wholly inside it; not if it starts before the fifth birthday and
// ends inside the band. "a to b years" = [12a, 12(b+1)) months. A page with no age counts as "no age given"; a section
// with its own age heading takes that heading's range. Safeguard for wide bands (owner's decision, 6 Dec 2026):
// SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Calls (for ../DECISIONS.md; detail in the quotes file): Raising Children Network's two "3-11 years" screen pages are
// not counted (age rule); Brazil's handbook is for birth to 9 by its own words, so its screens section doesn't count;
// Taiwan's handbook is out of this band (CALLS.md 10); HPB's teen page and its young children's page aren't counted; the AAP's school-age 5 C's page is read as 5 to 10; CPS's
// "school-aged children and teens" page gives no ages; KidsHealth NZ's "over 5 years" limit is read as from 6 (its
// "2 to 5 years" row runs to the sixth birthday) and only its own sentences count; WHO counts only for its formal
// recommendation (limit recreational screen time). No "Bodies differ" point: the numbers in T1 differ by body and are
// shown per body; the AAP's move away from fixed limits, Raising Children Network's advice against filters at 9 to 11
// and its advice to avoid surveillance apps are notes. P1 (hold off on a smartphone) is 1177 and the AEP, for 6
// to 11 years. O1b-O7, O14 and H3 are safety-related. 1177's Surfa lugnt, the AAP's media plan
// tool and Denmark's two screen pages were not saved (lead's calls, item 7) and are not used.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "AAP" | "CPS" | "RCN" | "NL" | "AEP" | "1177" | "HPB"
  | "UNICEF" | "KH" | "WHO";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-5cs-school-age", "aap-family-media-plan", "aap-5cs-media-guidance", "aap-cyberbullying", "aap-back-to-school", "aap-sleep-hours"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-screen-use-school-age", "cps-social-media", "cps-physical-activity-school-age"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-screen-time-6-11", "rcn-internet-safety-6-8", "rcn-internet-safety-9-11", "rcn-school-children-at-play", "rcn-homework", "rcn-screen-time-sleep"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-goede-schermtijd", "nji-kind-6-10-media", "nji-kind-10-12-media", "nji-regels-mediagebruik"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-6-11-pantallas"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["1177-barn-och-skarmar", "se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-abcs-screen-time", "hpb-screen-use-habits", "hpb-bedtime-habits", "hpb-foster-healthy-screen-use"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-safe-online", "unicef-cyberbullying"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-screen-time", "kidshealth-screen-time-tips"] },
  { code: "WHO", name: "World Health Organization", country: "International", refs: ["who-pa-sedentary-2020"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "AEP", "1177"];

export type Section = "normal" | "time" | "rules" | "content" | "you" | "phones" | "online" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/5-12y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N1", "section": "normal", "text": "Screens aren't all good or all bad: programmes and games that suit your child's age can be fun and help them learn.", "says": {"RCN": ["rcn-school-children-at-play"], "NL": ["nji-goede-schermtijd"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "HPB": ["hpb-abcs-screen-time"], "UNICEF": ["unicef-safe-online"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"RCN": "5-8 years", "NL": "no age given", "HPB": "no age given", "UNICEF": "no age given"}},
  {"id": "N2", "section": "normal", "text": "Many children of this age use screens to watch videos, play games and keep in touch with friends.", "says": {"AAP": ["aap-5cs-school-age"], "RCN": ["rcn-internet-safety-6-8"], "NL": ["nji-goede-schermtijd", "nji-kind-10-12-media"], "1177": ["1177-barn-och-skarmar", "se-1177-utveckling-10-12-ar"], "KH": ["kidshealth-screen-time"]}, "range": {"AAP": "5 to 10 years old", "RCN": "6-8 years", "NL": "Kind (6-12 jaar)"}},
  {"id": "N4", "section": "normal", "text": "Many children get their own phone or device in these years (agreed for 9 to 11 years).", "says": {"RCN": ["rcn-internet-safety-9-11"], "1177": ["1177-barn-och-skarmar"]}, "range": {"RCN": "9-11 years", "1177": "6 till 12 år"}, "detail": {"RCN": "At 9 to 11, children often have their own devices and go online by themselves.", "1177": "Many children get their own phone at 6 to 12."}},
  {"id": "N6", "section": "normal", "text": "Too much screen time can harm your child's health.", "says": {"CPS": ["cps-screen-use-school-age"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar"], "HPB": ["hpb-screen-use-habits", "hpb-foster-healthy-screen-use"], "KH": ["kidshealth-screen-time"]}, "range": {"CPS": "no age given", "1177": "5-6 år; 6-7 år; 8-9 år", "HPB": "no age given"}, "detail": {"CPS": "Time online affects sleep, mental health and how active children are.", "1177": "Unlimited screen time is harmful: it takes time from being active, playing and being with others.", "HPB": "More children are becoming short-sighted, and long hours on screens mean less time being active (for 7 to 12 years).", "KH": "It can affect eyesight, sleep, brain development, physical health and wellbeing."}},
  {"id": "T1", "section": "time", "text": "Set limits on how much time your child spends on screens outside school.", "says": {"AAP": ["aap-5cs-school-age"], "CPS": ["cps-physical-activity-school-age", "cps-screen-use-school-age"], "RCN": ["rcn-screen-time-6-11"], "NL": ["nji-goede-schermtijd"], "1177": ["1177-barn-och-skarmar", "se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "HPB": ["hpb-screen-use-habits", "hpb-foster-healthy-screen-use"], "KH": ["kidshealth-screen-time", "kidshealth-screen-time-tips"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"AAP": "5 to 10 years old", "CPS": "no age given", "RCN": "6-11 years", "NL": "Kind (6-12 jaar)", "HPB": "7 to 12 years old"}, "detail": {"AAP": "Keep limits so that schoolwork and other activities get done.", "CPS": "Manage screen use through plans, rules and limits; its school-age physical activity page says no more than 2 hours a day of screen time for fun.", "RCN": "Time limits are fine as part of your family rules.", "NL": "About 1 to 2 hours a day at 6 to 12, spread over the day; the Dutch guideline it cites gives up to 1 hour at 4 to 8, 1.5 hours at 8 to 10 and 2 hours at 10 to 12.", "1177": "No more than 1 to 2 hours a day at 6 to 12 (its screens page; its development pages say no more than 2 hours).", "HPB": "Less than 2 hours a day outside schoolwork at 7 to 12.", "KH": "Up to 2 hours of screen use for fun a day for children over 5; discuss a healthy limit.", "WHO": "Limit time spent sitting still, particularly screen time for fun (5 to 17 years; no number given)."}, "note": "The American Academy of Pediatrics no longer gives a set number of hours: it says a fixed limit such as the 2-hour rule of past years doesn't cover everything children need. The Netherlands Youth Institute says what your child does on screens, and when, matters more than how long."},
  {"id": "T2", "section": "time", "text": "Screen time for schoolwork doesn't count towards these limits.", "says": {"NL": ["nji-goede-schermtijd"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-screen-use-habits"]}, "range": {"NL": "no age given", "HPB": "7 to 12 years old"}},
  {"id": "T3", "section": "time", "text": "Balance screens with other things your child needs, such as sleep, being active, time with others and schoolwork.", "says": {"AAP": ["aap-5cs-school-age"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-screen-time-6-11"], "NL": ["nji-goede-schermtijd"], "AEP": ["aep-6-11-pantallas"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-abcs-screen-time"], "UNICEF": ["unicef-safe-online"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "5 to 10 years old", "CPS": "no age given", "RCN": "6-11 years", "NL": "Kind (6-12 jaar)", "AEP": "6 a 11 años", "HPB": "no age given", "UNICEF": "no age given"}},
  {"id": "T4", "section": "time", "text": "Encourage your child to be active and play outside as well.", "says": {"RCN": ["rcn-screen-time-6-11"], "NL": ["nji-goede-schermtijd"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-abcs-screen-time"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"RCN": "6-11 years", "NL": "Kind (6-12 jaar)", "HPB": "no age given"}, "detail": {"RCN": "Play outside several times a day."}},
  {"id": "T5", "section": "time", "text": "Keep screen sessions short, with regular breaks (agreed for 6 to 12 years).", "says": {"RCN": ["rcn-screen-time-6-11"], "HPB": ["hpb-abcs-screen-time"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"RCN": "6-11 years", "HPB": "no age given", "KH": "For tamariki aged 6 to 12 years old"}, "detail": {"RCN": "Especially when your child is sitting or lying down.", "HPB": "Frequent eye breaks.", "KH": "A break every 20 minutes at 6 to 12."}},
  {"id": "N5", "section": "time", "text": "Screen use can strain your child's neck.", "says": {"RCN": ["rcn-homework"], "1177": ["1177-barn-och-skarmar"]}, "detail": {"RCN": "Put screens at eye level and a comfortable distance to reduce neck and eye strain.", "1177": "Long use can cause neck and back pain."}},
  {"id": "T6", "section": "time", "text": "A timer can help with screen limits and breaks.", "says": {"RCN": ["rcn-screen-time-6-11"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"RCN": "6-11 years"}, "detail": {"RCN": "A timer to set breaks.", "1177": "Set a timer or alarm, and help your child finish by saying there are 5 minutes left."}},
  {"id": "T7", "section": "time", "text": "Keep to the limits you've agreed, even if your child gets upset.", "says": {"1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-abcs-screen-time"]}, "range": {"HPB": "no age given"}, "detail": {"1177": "Conflicts usually ease once your child is used to the routine.", "HPB": "Be understanding, but don't give in."}},
  {"id": "R1", "section": "rules", "text": "Make family rules or a screen plan together with your child.", "says": {"AAP": ["aap-5cs-school-age", "aap-family-media-plan"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-screen-time-6-11", "rcn-internet-safety-6-8", "rcn-internet-safety-9-11"], "NL": ["nji-goede-schermtijd", "nji-kind-6-10-media", "nji-regels-mediagebruik"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-abcs-screen-time", "hpb-screen-use-habits"], "UNICEF": ["unicef-safe-online"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "6-11 years", "NL": "no age given", "HPB": "no age given", "UNICEF": "no age given"}, "detail": {"NL": "Rules about when and for how long your child can use media.", "HPB": "A plan that balances screens with being active, family time, sleep and schoolwork."}},
  {"id": "R2", "section": "rules", "text": "Rules work best when the whole family follows them, parents included.", "says": {"AAP": ["aap-5cs-school-age", "aap-family-media-plan"], "CPS": ["cps-screen-use-school-age", "cps-social-media"], "RCN": ["rcn-screen-time-6-11"], "NL": ["nji-regels-mediagebruik"], "1177": ["1177-barn-och-skarmar"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "6-11 years", "NL": "no age given"}},
  {"id": "R4", "section": "rules", "text": "Review your family's screen rules regularly, and change them when needed.", "says": {"AAP": ["aap-family-media-plan"], "CPS": ["cps-screen-use-school-age"], "NL": ["nji-regels-mediagebruik"], "1177": ["1177-barn-och-skarmar"]}, "range": {"AAP": "no age given", "CPS": "no age given", "NL": "no age given"}, "detail": {"AAP": "Plans should change as your child grows."}},
  {"id": "R5", "section": "rules", "text": "Keep mealtimes free of screens.", "says": {"AAP": ["aap-family-media-plan"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-screen-time-6-11"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-abcs-screen-time"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "6-11 years", "HPB": "no age given"}},
  {"id": "R6", "section": "rules", "text": "Have some screen-free times or places at home.", "says": {"AAP": ["aap-family-media-plan"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-internet-safety-6-8", "rcn-internet-safety-9-11"], "1177": ["1177-barn-och-skarmar"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "6-8 years; 9-11 years"}},
  {"id": "R8", "section": "rules", "text": "Keep screens for fun switched off during homework.", "says": {"AAP": ["aap-family-media-plan", "aap-back-to-school"], "RCN": ["rcn-homework"]}, "range": {"AAP": "no age given"}, "detail": {"RCN": "You could talk with older children about not using screens for fun until homework is finished."}},
  {"id": "R10", "section": "rules", "text": "Find out how your child's school uses screens and digital learning.", "says": {"CPS": ["cps-screen-use-school-age"], "UNICEF": ["unicef-safe-online"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"CPS": "no age given", "UNICEF": "no age given"}},
  {"id": "B1", "section": "rules", "text": "Keep screens in shared family spaces, not in your child's bedroom.", "says": {"AAP": ["aap-sleep-hours"], "CPS": ["cps-screen-use-school-age", "cps-social-media"], "RCN": ["rcn-screen-time-6-11", "rcn-internet-safety-6-8"], "AEP": ["aep-6-11-pantallas"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "6-11 years", "AEP": "6 a 11 años"}, "detail": {"AAP": "Keep all screens out of children's bedrooms, especially at night.", "AEP": "At 6 to 11, no computer, games console or TV in their bedroom."}},
  {"id": "B2", "section": "rules", "text": "Keep phones and other devices out of your child's bedroom at night.", "says": {"AAP": ["aap-sleep-hours"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-screen-time-6-11", "rcn-screen-time-sleep"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-bedtime-habits"]}, "range": {"AAP": "no age given", "CPS": "no age given", "HPB": "7 to 12 years old"}, "detail": {"RCN": "Then your child can't stay up late gaming or messaging friends."}, "note": "The sleep topic covers screens before bed."},
  {"id": "C1", "section": "content", "text": "Help your child choose good-quality programmes, games and apps that suit their age.", "says": {"AAP": ["aap-family-media-plan"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-screen-time-6-11", "rcn-school-children-at-play"], "NL": ["nji-goede-schermtijd", "nji-kind-10-12-media"], "AEP": ["aep-6-11-pantallas"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-safe-online"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "5-8 years; 6-11 years", "NL": "no age given", "AEP": "6 a 11 años", "1177": "6 till 12 år", "UNICEF": "no age given"}},
  {"id": "C2", "section": "content", "text": "Use age limits, ratings and reviews to check that games, films and apps are right for your child (agreed for 5 to 11 years).", "says": {"AAP": ["aap-5cs-school-age"], "RCN": ["rcn-internet-safety-6-8", "rcn-internet-safety-9-11"], "1177": ["1177-barn-och-skarmar"]}, "range": {"AAP": "5 to 10 years old", "RCN": "6-8 years; 9-11 years"}, "detail": {"AAP": "Avoid games rated for teens, which have more gore and sexual content.", "1177": "Follow the age limits for apps, games, films and social media."}},
  {"id": "C3", "section": "content", "text": "Keep your child away from violent films and games.", "says": {"AAP": ["aap-family-media-plan"], "RCN": ["rcn-screen-time-sleep"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"]}, "range": {"AAP": "no age given"}, "detail": {"RCN": "Limit and keep an eye on violent or stressful content.", "1177": "Also adult news programmes."}},
  {"id": "C4", "section": "content", "text": "Watch, play and go online together with your child.", "says": {"AAP": ["aap-5cs-school-age"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-internet-safety-6-8", "rcn-internet-safety-9-11", "rcn-school-children-at-play"], "NL": ["nji-goede-schermtijd", "nji-kind-6-10-media", "nji-kind-10-12-media"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-abcs-screen-time"], "UNICEF": ["unicef-safe-online"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "5 to 10 years old", "CPS": "no age given", "RCN": "5-8 years; 9-11 years", "NL": "no age given", "HPB": "no age given", "UNICEF": "no age given"}},
  {"id": "C5", "section": "content", "text": "Take an interest in what your child does on screens, and talk with them about it.", "says": {"AAP": ["aap-5cs-school-age", "aap-5cs-media-guidance"], "CPS": ["cps-screen-use-school-age", "cps-social-media"], "RCN": ["rcn-internet-safety-9-11"], "NL": ["nji-kind-10-12-media"], "1177": ["1177-barn-och-skarmar", "se-1177-utveckling-10-12-ar"], "HPB": ["hpb-foster-healthy-screen-use"], "UNICEF": ["unicef-cyberbullying"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "9-11 years", "NL": "Kind 10-12 jaar", "HPB": "primary school-going child (aged 7–12)", "UNICEF": "10-13 years"}},
  {"id": "C6", "section": "content", "text": "Help your child see that not everything online is true or real.", "says": {"AAP": ["aap-family-media-plan"], "CPS": ["cps-social-media"], "RCN": ["rcn-internet-safety-9-11"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-safe-online"]}, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "9-11 years", "UNICEF": "no age given"}, "detail": {"1177": "What people show on social media isn't the whole of their lives."}},
  {"id": "C7", "section": "content", "text": "Talk with your child about advertising and things that are trying to sell to them.", "says": {"AAP": ["aap-family-media-plan"], "RCN": ["rcn-internet-safety-6-8"], "UNICEF": ["unicef-safe-online"]}, "range": {"AAP": "no age given", "RCN": "6-8 years", "UNICEF": "no age given"}},
  {"id": "C8", "section": "content", "text": "Use device settings to stop or control buying in apps and games (agreed for 6 to 11 years).", "says": {"AAP": ["aap-family-media-plan"], "RCN": ["rcn-internet-safety-6-8", "rcn-internet-safety-9-11"]}, "range": {"AAP": "no age given", "RCN": "6-8 years; 9-11 years"}, "detail": {"RCN": "Switch off in-app purchases and one-click payments, and agree rules about buying online."}},
  {"id": "C9", "section": "content", "text": "Keep an eye on what your child watches and does on screens.", "says": {"AAP": ["aap-5cs-school-age", "aap-back-to-school"], "NL": ["nji-kind-6-10-media", "nji-kind-10-12-media"], "AEP": ["aep-6-11-pantallas"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-8-9-ar"], "HPB": ["hpb-foster-healthy-screen-use"], "KH": ["kidshealth-screen-time"]}, "range": {"AAP": "no age given", "NL": "Kind 6-10 jaar; Kind 10-12 jaar", "AEP": "6 a 11 años", "1177": "5-6 år; 8-9 år", "HPB": "primary school-going child (aged 7–12)"}, "detail": {"NL": "At 6 to 10, let your child use media on their own but stay nearby; at 10 to 12, look in now and then.", "AEP": "At 6 to 11, an adult should always know where your child is browsing.", "HPB": "Don't let your child use screens or the internet without supervision (7 to 12 years).", "KH": "Check that what your child watches is suitable."}, "note": "Raising Children Network suggests avoiding surveillance apps (see O9)."},
  {"id": "Y1", "section": "you", "text": "Set a good example with your own screen use.", "says": {"AAP": ["aap-family-media-plan"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-screen-time-6-11"], "NL": ["nji-goede-schermtijd"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-abcs-screen-time", "hpb-screen-use-habits"], "UNICEF": ["unicef-safe-online"], "KH": ["kidshealth-screen-time"]}, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "6-11 years", "NL": "Kind (6-12 jaar)", "HPB": "no age given", "UNICEF": "no age given"}},
  {"id": "Y2", "section": "you", "text": "Put your own phone or screen away when you're spending time with your child.", "says": {"AAP": ["aap-5cs-school-age"], "NL": ["nji-goede-schermtijd"], "1177": ["1177-barn-och-skarmar", "se-1177-utveckling-5-6-ar"], "HPB": ["hpb-screen-use-habits"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "5 to 10 years old", "NL": "Kind (6-12 jaar)", "HPB": "7 to 12 years old"}, "detail": {"AAP": "For example at bedtime, at dinner and in the car.", "1177": "For example at meals; a parent on a screen notices less of what their child needs."}},
  {"id": "Y4", "section": "you", "text": "Think before you share photos or other things about your child online.", "says": {"CPS": ["cps-social-media"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-safe-online"]}, "range": {"CPS": "no age given", "UNICEF": "no age given"}, "detail": {"CPS": "Ask your child before you share anything about them.", "1177": "Think before posting pictures and videos of your own or other people's children."}},
  {"id": "P1", "section": "phones", "text": "Hold off on giving your child a smartphone of their own (agreed for 6 to 11 years).", "says": {"AEP": ["aep-6-11-pantallas"], "1177": ["1177-barn-och-skarmar"]}, "range": {"AEP": "6 a 11 años"}, "detail": {"AEP": "At 6 to 11, a mobile phone generally isn't needed.", "1177": "Sweden's Public Health Agency advises waiting until 13: it lowers the risk that your child sees content they aren't ready for."}},
  {"id": "P3", "section": "phones", "text": "Your child isn't ready for their own social media accounts yet (agreed for 5 to 10 years).", "says": {"AAP": ["aap-5cs-school-age"], "HPB": ["hpb-foster-healthy-screen-use"]}, "range": {"AAP": "5 to 10 years old", "HPB": "primary school-going child (aged 7–12)"}, "detail": {"AAP": "Not ready at 5 to 10; child-friendly messaging apps might work instead.", "HPB": "Children under 13 shouldn't have access to social media (a page for 7 to 12 years)."}},
  {"id": "P5", "section": "phones", "text": "Talk with your child about their chats and messages with friends.", "says": {"AAP": ["aap-5cs-school-age"], "CPS": ["cps-social-media"], "1177": ["se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "UNICEF": ["unicef-safe-online"]}, "range": {"AAP": "5 to 10 years old", "CPS": "no age given", "1177": "8-9 år; 10-12 år", "UNICEF": "no age given"}, "detail": {"AAP": "If they've started texting friends, check in on how it's going.", "1177": "Talk about what to write and how; at this age, keep track of their conversations."}},
  {"id": "O1", "section": "online", "text": "Children can come across things online that aren't meant for them, such as violence or sexual content.", "says": {"AAP": ["aap-5cs-school-age"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-internet-safety-6-8", "rcn-internet-safety-9-11"], "1177": ["1177-barn-och-skarmar"]}, "range": {"AAP": "5 to 10 years old", "CPS": "no age given", "RCN": "6-8 years; 9-11 years"}},
  {"id": "O1b", "section": "online", "text": "Talk with your child about upsetting things they might come across online.", "says": {"CPS": ["cps-social-media"], "RCN": ["rcn-internet-safety-6-8"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-safe-online"]}, "safety": true, "range": {"CPS": "no age given", "RCN": "6-8 years", "UNICEF": "no age given"}, "detail": {"RCN": "Name the kinds of things to look out for.", "1177": "Talk about violence and sexual content online."}},
  {"id": "O2", "section": "online", "text": "Tell your child to come to you or another adult they trust if something online upsets or worries them.", "says": {"AAP": ["aap-5cs-school-age"], "CPS": ["cps-social-media"], "RCN": ["rcn-internet-safety-6-8", "rcn-internet-safety-9-11"], "AEP": ["aep-6-11-pantallas"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-safe-online", "unicef-cyberbullying"]}, "safety": true, "range": {"AAP": "5 to 10 years old", "CPS": "no age given", "RCN": "6-8 years; 9-11 years", "AEP": "6 a 11 años", "UNICEF": "no age given"}},
  {"id": "O3", "section": "online", "text": "If your child tells you something went wrong online, help them without blaming or punishing them.", "says": {"AAP": ["aap-cyberbullying"], "CPS": ["cps-social-media"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-safe-online", "unicef-cyberbullying"]}, "safety": true, "range": {"AAP": "no age given", "CPS": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "Don't threaten to take away their device: they may be less willing to tell you next time.", "1177": "Tell your child you will help, whatever part they played."}},
  {"id": "O4", "section": "online", "text": "Teach your child never to give out personal details online, such as their name, address, school or photos.", "says": {"CPS": ["cps-social-media"], "RCN": ["rcn-internet-safety-6-8", "rcn-internet-safety-9-11"], "AEP": ["aep-6-11-pantallas"], "UNICEF": ["unicef-safe-online"], "KH": ["kidshealth-screen-time-tips"]}, "safety": true, "range": {"CPS": "no age given", "RCN": "6-8 years; 9-11 years", "AEP": "6 a 11 años", "UNICEF": "no age given"}, "detail": {"CPS": "Encourage an online nickname instead of a real name."}},
  {"id": "O5", "section": "online", "text": "Talk with your child about what to do if someone they don't know contacts them online.", "says": {"CPS": ["cps-social-media"], "RCN": ["rcn-internet-safety-6-8"], "AEP": ["aep-6-11-pantallas"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-safe-online"]}, "safety": true, "range": {"CPS": "no age given", "RCN": "6-8 years", "AEP": "6 a 11 años", "UNICEF": "no age given"}, "detail": {"CPS": "Adults shouldn't be contacting children online; don't accept friend requests from people you don't know in real life.", "RCN": "Ask your child to tell you, and not to talk online with people they don't know in person.", "AEP": "Never meet up with someone you met online.", "1177": "Some people contact children to harm or trick them, and someone who says they're a child may be an adult.", "UNICEF": "People sometimes pretend to be someone they're not."}},
  {"id": "O14", "section": "online", "text": "Teach your child not to share their passwords, even with friends.", "says": {"CPS": ["cps-social-media"], "AEP": ["aep-6-11-pantallas"], "UNICEF": ["unicef-safe-online"]}, "safety": true, "range": {"CPS": "no age given", "AEP": "6 a 11 años", "UNICEF": "no age given"}, "detail": {"AEP": "At 6 to 11: never give out passwords online."}},
  {"id": "O6", "section": "online", "text": "Check the privacy and safety settings on your child's apps and devices.", "says": {"AAP": ["aap-family-media-plan"], "CPS": ["cps-screen-use-school-age", "cps-social-media"], "RCN": ["rcn-internet-safety-6-8", "rcn-internet-safety-9-11"], "NL": ["nji-kind-10-12-media"], "UNICEF": ["unicef-safe-online"]}, "safety": true, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "6-8 years; 9-11 years", "NL": "Kind 10-12 jaar", "UNICEF": "no age given"}, "detail": {"RCN": "Including location services; show your child how to check them too."}},
  {"id": "O7", "section": "online", "text": "Parental controls can help you manage what your child sees and uses.", "says": {"AAP": ["aap-5cs-school-age", "aap-family-media-plan"], "CPS": ["cps-screen-use-school-age", "cps-social-media"], "RCN": ["rcn-internet-safety-6-8"], "AEP": ["aep-6-11-pantallas"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-foster-healthy-screen-use"], "UNICEF": ["unicef-safe-online"], "KH": ["kidshealth-screen-time", "kidshealth-screen-time-tips"]}, "safety": true, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "6-8 years", "AEP": "6 a 11 años", "1177": "6 till 12 år", "HPB": "primary school-going child (aged 7–12)", "UNICEF": "no age given"}, "detail": {"AAP": "Not 100% effective.", "RCN": "At 6 to 8; they can't always protect against everything.", "AEP": "At 6 to 11, computers should block some websites.", "1177": "At 6 to 12, a child account linked to yours lets you choose which apps your child can use.", "UNICEF": "For younger children, for example safe search."}, "note": "Raising Children Network's page for 9 to 11 years advises against filters that restrict what your child can see: they may push your child to go online elsewhere, or make them afraid to tell you about a bad experience."},
  {"id": "O9", "section": "online", "text": "If you check what your child does online, be open with them about it (agreed for 6 to 8 years).", "says": {"CPS": ["cps-social-media"], "RCN": ["rcn-internet-safety-6-8"]}, "range": {"CPS": "no age given", "RCN": "6-8 years"}, "detail": {"RCN": "Tell your child why you're doing it and for how long."}, "note": "Raising Children Network suggests trying to avoid checking browser history or using surveillance apps, as it can tell your child you don't trust them."},
  {"id": "O11", "section": "online", "text": "Teach your child to think before posting photos or comments online.", "says": {"CPS": ["cps-social-media"], "RCN": ["rcn-internet-safety-6-8", "rcn-internet-safety-9-11"], "UNICEF": ["unicef-safe-online", "unicef-cyberbullying"]}, "range": {"CPS": "no age given", "RCN": "6-8 years; 9-11 years", "UNICEF": "no age given"}, "detail": {"CPS": "Posts aren't temporary, whatever the app says.", "RCN": "At 9 to 11, help your child understand the consequences of posting: once something is online, it's very hard to get rid of.", "UNICEF": "Once shared, it's hard to control what happens to it."}},
  {"id": "O10", "section": "online", "text": "Talk with your child about being kind and respectful online.", "says": {"AAP": ["aap-cyberbullying"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-internet-safety-6-8"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-safe-online"]}, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "6-8 years", "UNICEF": "no age given"}, "detail": {"RCN": "Don't do or say anything online that you wouldn't face to face."}},
  {"id": "O13", "section": "online", "text": "Talk with other parents about their screen and online rules (agreed for 6 to 11 years).", "says": {"RCN": ["rcn-internet-safety-6-8", "rcn-internet-safety-9-11"], "1177": ["1177-barn-och-skarmar"]}, "range": {"RCN": "6-8 years; 9-11 years"}, "detail": {"RCN": "Before deciding whether your child can go to a friend's house.", "1177": "Similar rules among friends make it less likely that your child feels left out."}},
  {"id": "H1", "section": "help", "text": "Talk to a doctor or other professional if screen use seems to be harming your child or causing a lot of conflict.", "says": {"AAP": ["aap-5cs-media-guidance"], "CPS": ["cps-screen-use-school-age"], "1177": ["1177-barn-och-skarmar"]}, "range": {"AAP": "no age given", "CPS": "no age given"}, "detail": {"AAP": "If screens have become your child's main way to calm down or fall asleep, talk to your paediatrician, a therapist or others about other ways.", "CPS": "Talk to your child's doctor if signs of a problem last or affect family life.", "1177": "Contact a health centre if you argue a lot about screen time, your child is unwell (for example sleeping badly or losing interest in activities), or their screen use looks like an addiction."}},
  {"id": "H3", "section": "help", "text": "If you think your child has been harmed or exploited online, contact a helpline, or the police if it's a crime.", "says": {"1177": ["1177-barn-och-skarmar"]}, "safety": true, "note": "UNICEF advises parents in general to find out about local helplines and how to report harmful content."},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Screens at this age", intro: "What bodies describe as usual between the fifth and 13th birthdays. Ages are given where bodies agree for only part of that time." },
  { id: "time", theme: "screens", title: "How much screen time" },
  { id: "rules", theme: "screens", title: "Family rules and screen-free times" },
  { id: "content", theme: "screens", title: "What to watch and play" },
  { id: "you", theme: "screens", title: "Your own screen use" },
  { id: "phones", theme: "screens", title: "Phones and social media" },
  { id: "online", theme: "screens", title: "Staying safe online" },
  { id: "help", theme: "help", title: "Screens and online safety" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 5–12 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "screens", title: "Screens and online safety", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [60, 156];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N1": {"RCN": [[60, 108]], "NL": [null], "1177": [[60, 84], [72, 96], [96, 120], [120, 156]], "HPB": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "N2": {"AAP": [[60, 132]], "RCN": [[72, 108]], "NL": [[72, 156], [120, 156]], "1177": [[0, 216], [120, 156]], "KH": [[0, 216]]},
  "N4": {"RCN": [[108, 144]], "1177": [[72, 156]]},
  "N6": {"CPS": [null], "1177": [[60, 84], [72, 96], [96, 120]], "HPB": [[84, 156], null], "KH": [[0, 216]]},
  "T1": {"AAP": [[60, 132]], "CPS": [null], "RCN": [[72, 144]], "NL": [[72, 156]], "1177": [[60, 84], [72, 96], [72, 156], [96, 120], [120, 156]], "HPB": [[84, 156]], "KH": [[0, 216], [72, 216]], "WHO": [[60, 216]]},
  "T2": {"NL": [null], "1177": [[0, 216]], "HPB": [[84, 156]]},
  "T3": {"AAP": [[60, 132]], "CPS": [null], "RCN": [[72, 144]], "NL": [[72, 156]], "AEP": [[72, 144]], "1177": [[0, 216], [72, 156]], "HPB": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "T4": {"RCN": [[72, 144]], "NL": [[72, 156]], "1177": [[0, 216]], "HPB": [null], "KH": [[0, 216]]},
  "T5": {"RCN": [[72, 144]], "HPB": [null], "KH": [[72, 156]]},
  "N5": {"RCN": [[60, 228]], "1177": [[0, 216]]},
  "T6": {"RCN": [[72, 144]], "1177": [[60, 84], [72, 96], [96, 120], [120, 156]], "KH": [[0, 216]]},
  "T7": {"1177": [[0, 216]], "HPB": [null]},
  "R1": {"AAP": [[60, 132], null], "CPS": [null], "RCN": [[72, 108], [72, 144], [108, 144]], "NL": [[72, 132], [72, 156], null], "1177": [[0, 216]], "HPB": [[84, 156], null], "UNICEF": [null], "KH": [[0, 216]]},
  "R2": {"AAP": [[60, 132], null], "CPS": [null], "RCN": [[72, 144]], "NL": [null], "1177": [[0, 216]], "KH": [[0, 216]]},
  "R4": {"AAP": [null], "CPS": [null], "NL": [null], "1177": [[0, 216]]},
  "R5": {"AAP": [null], "CPS": [null], "RCN": [[72, 144]], "1177": [[0, 216]], "HPB": [null], "KH": [[0, 216]]},
  "R6": {"AAP": [null], "CPS": [null], "RCN": [[72, 108], [108, 144]], "1177": [[0, 216]], "KH": [[0, 216]]},
  "R8": {"AAP": [null], "RCN": [[60, 228]]},
  "R10": {"CPS": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "B1": {"AAP": [null], "CPS": [null], "RCN": [[72, 108], [72, 144]], "AEP": [[72, 144]], "KH": [[0, 216]]},
  "B2": {"AAP": [null], "CPS": [null], "RCN": [[36, 228], [72, 144]], "1177": [[0, 216]], "HPB": [[84, 156]]},
  "C1": {"AAP": [null], "CPS": [null], "RCN": [[60, 108], [72, 144]], "NL": [[120, 156], null], "AEP": [[72, 144]], "1177": [[72, 156]], "UNICEF": [null], "KH": [[0, 216]]},
  "C2": {"AAP": [[60, 132]], "RCN": [[72, 108], [108, 144]], "1177": [[0, 216], [72, 156]]},
  "C3": {"AAP": [null], "RCN": [[36, 228]], "1177": [[60, 84], [72, 96], [96, 120], [120, 156]]},
  "C4": {"AAP": [[60, 132]], "CPS": [null], "RCN": [[60, 108], [72, 108], [108, 144]], "NL": [[72, 132], [120, 156], null], "1177": [[0, 216], [72, 156]], "HPB": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "C5": {"AAP": [[60, 132], null], "CPS": [null], "RCN": [[108, 144]], "NL": [[120, 156]], "1177": [[0, 216], [72, 156], [120, 156]], "HPB": [[84, 156]], "UNICEF": [[120, 168]], "KH": [[0, 216]]},
  "C6": {"AAP": [null], "CPS": [null], "RCN": [[108, 144]], "1177": [[0, 216]], "UNICEF": [null]},
  "C7": {"AAP": [null], "RCN": [[72, 108]], "UNICEF": [null]},
  "C8": {"AAP": [null], "RCN": [[72, 108], [108, 144]]},
  "C9": {"AAP": [[60, 132], null], "NL": [[72, 132], [120, 156]], "AEP": [[72, 144]], "1177": [[60, 84], [96, 120]], "HPB": [[84, 156]], "KH": [[0, 216]]},
  "Y1": {"AAP": [null], "CPS": [null], "RCN": [[72, 144]], "NL": [[72, 156]], "1177": [[0, 216]], "HPB": [[84, 156], null], "UNICEF": [null], "KH": [[0, 216]]},
  "Y2": {"AAP": [[60, 132]], "NL": [[72, 156]], "1177": [[0, 216], [60, 84]], "HPB": [[84, 156]], "KH": [[0, 216]]},
  "Y4": {"CPS": [null], "1177": [[0, 216]], "UNICEF": [null]},
  "P1": {"AEP": [[72, 144]], "1177": [[0, 216]]},
  "P3": {"AAP": [[60, 132]], "HPB": [[84, 156]]},
  "P5": {"AAP": [[60, 132]], "CPS": [null], "1177": [[96, 120], [120, 156]], "UNICEF": [null]},
  "O1": {"AAP": [[60, 132]], "CPS": [null], "RCN": [[72, 108], [108, 144]], "1177": [[0, 216]]},
  "O1b": {"CPS": [null], "RCN": [[72, 108]], "1177": [[0, 216]], "UNICEF": [null]},
  "O2": {"AAP": [[60, 132]], "CPS": [null], "RCN": [[72, 108], [108, 144]], "AEP": [[72, 144]], "1177": [[0, 216]], "UNICEF": [null]},
  "O3": {"AAP": [null], "CPS": [null], "1177": [[0, 216]], "UNICEF": [null]},
  "O4": {"CPS": [null], "RCN": [[72, 108], [108, 144]], "AEP": [[72, 144]], "UNICEF": [null], "KH": [[0, 216]]},
  "O5": {"CPS": [null], "RCN": [[72, 108]], "AEP": [[72, 144]], "1177": [[0, 216], [72, 156]], "UNICEF": [null]},
  "O14": {"CPS": [null], "AEP": [[72, 144]], "UNICEF": [null]},
  "O6": {"AAP": [null], "CPS": [null], "RCN": [[72, 108], [108, 144]], "NL": [[120, 156]], "UNICEF": [null]},
  "O7": {"AAP": [[60, 132], null], "CPS": [null], "RCN": [[72, 108]], "AEP": [[72, 144]], "1177": [[72, 156]], "HPB": [[84, 156]], "UNICEF": [null], "KH": [[0, 216]]},
  "O9": {"CPS": [null], "RCN": [[72, 108]]},
  "O11": {"CPS": [null], "RCN": [[72, 108], [108, 144]], "UNICEF": [[120, 168], null]},
  "O10": {"AAP": [null], "CPS": [null], "RCN": [[72, 108]], "1177": [[0, 216], [72, 156]], "UNICEF": [null]},
  "O13": {"RCN": [[72, 108], [108, 144]], "1177": [[0, 216]]},
  "H1": {"AAP": [null], "CPS": [null], "1177": [[0, 216]]},
  "H3": {"1177": [[0, 216]]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [
  {"point": "P3", "body": "1177", "why": "its page is for another age (5-6 år)"},
];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {
  "P3": {"1177": {"spans": [[60, 84]]}},
};
// Points whose agreement holds for only part of 3 to 5 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"N4": {"from": 108, "to": 144, "words": "(agreed for 9 to 11 years)"}, "T5": {"from": 72, "to": 156, "words": "(agreed for 6 to 12 years)"}, "C2": {"from": 60, "to": 144, "words": "(agreed for 5 to 11 years)"}, "C8": {"from": 72, "to": 144, "words": "(agreed for 6 to 11 years)"}, "P1": {"from": 72, "to": 144, "words": "(agreed for 6 to 11 years)"}, "P3": {"from": 60, "to": 132, "words": "(agreed for 5 to 10 years)"}, "O9": {"from": 72, "to": 108, "words": "(agreed for 6 to 8 years)"}, "O13": {"from": 72, "to": 144, "words": "(agreed for 6 to 11 years)"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "nji-goede-schermtijd", body: "NL", flag: "no date shown" },
  { ref: "aep-6-11-pantallas", body: "AEP", flag: "no date shown" },
  { ref: "nji-kind-6-10-media", body: "NL", flag: "no date shown" },
  { ref: "nji-kind-10-12-media", body: "NL", flag: "no date shown" },
  { ref: "nji-regels-mediagebruik", body: "NL", flag: "no date shown" },
  { ref: "hpb-foster-healthy-screen-use", body: "HPB", flag: "no date shown" },
  { ref: "unicef-safe-online", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-cyberbullying", body: "UNICEF", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 13 Dec 2026; ledger: project files parenting/5-12y/saved-2026-12-13.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
