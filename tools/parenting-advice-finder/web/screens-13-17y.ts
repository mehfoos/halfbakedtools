// Screens, social media and online safety, 13–17 years (13th to 18th birthday): what public health and professional
// bodies advise. First pass, 19 Dec 2026, by Claude (Opus 5.5, high effort), under the owner's delegation of judgement
// calls (18 Dec 2026). Independent check to follow. Every tick was matched by program to the owner's copy; the exact
// words are in the project file parenting/13-18y/screens-13-17y-first-pass-quotes.md. This file is generated: change
// parenting/13-18y/scripts/build_screens.py and screens_ev.py (project files), not this file.
// Scope: how much screen time, family rules and screen-free times, phones at night (the bedroom; screens before bed
// are the sleep topic's), social media (body image, what they see, a first smartphone), gaming, privacy and online
// safety, sharing images and sextortion as online-safety advice only (no sex education), cyberbullying from the online
// side (the friends topic covers bullying in general), your own screen use, and when to get help. Mental health and
// eating disorders are not restated.
// Age rule for this band (brief, 19 Dec 2026): a page counts if its range covers all of 13–17, starts inside the band
// and runs to the 18th birthday or later, or lies wholly inside it; not if it starts before 13 and ends before 18. A
// page with only words like "teen" counts as "no age given"; a section with its own age heading takes that heading's
// range. Safeguard for wide bands (owner's decision, 6 Dec 2026): SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Calls (detail in the quotes file): the AAP's media pages are not on the teen hub and give no age of their own (read
// as no age given); its older-teens page is 15 to 17. UNICEF's two tip pages by one named psychologist count with a
// note; its interview with three psychologists counts only for their advice to parents, not their own family rules.
// The NJi's "Tieners" example rules give no ages and count. The AEP's 2 hours at 13 to 16 includes school time (T2's
// note); Raising Children Network's advice against filters is O16's note. T1 (set limits) is not "Bodies differ": the
// numbers differ by body and are shown per body. Safety-related: N9, O1-O6, O11, O14-O16, X1-X3, CB1-CB3, CB5, H2-H4.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "NL" | "SST"
  | "AEP" | "1177" | "HPB" | "UNICEF" | "KH" | "WHO";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-healthy-weight-children"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-cyberbullying"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-5cs-older-teens", "aap-teen-media-smart-safe", "aap-social-media-body-image", "aap-sextortion", "aap-unhealthy-video-gaming", "aap-cyberbullying"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-screen-use-school-age", "cps-social-media"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-healthy-screen-time-teens", "rcn-managing-screen-time-teens", "rcn-internet-safety-teens", "rcn-social-media-teens", "rcn-healthy-gaming-children-teens", "rcn-cyberbullying-helping", "rcn-screen-time-sleep"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-goede-schermtijd", "nji-regels-mediagebruik", "nji-sociale-media-identiteit", "nji-online-pesten"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-tf-god-skaermtid", "sst-tf-skaermvaner-aftenen", "sst-tf-digitale-verden", "sst-skaermbrug"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-pantallas-2025", "aep-cerebro-infantil-pantallas", "aep-ciberacoso-prevencion"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["1177-barn-och-skarmar"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-untangle-from-the-web", "hpb-peer-pressure-media"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-teens-screen-time", "unicef-teens-social-media-ban", "unicef-teens-social-media-mh", "unicef-online-privacy", "unicef-safe-online", "unicef-cyberbullying"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-screen-time-tips"] },
  { code: "WHO", name: "World Health Organization", country: "International", refs: ["who-pa-sedentary-2020"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "SST", "AEP", "1177"];

export type Section = "normal" | "time" | "rules" | "social" | "you" | "online" | "images" | "bullying" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/13-18y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N1", "section": "normal", "text": "Screens can be part of a healthy teenage life when they're balanced with other things.", "says": {"RCN": ["rcn-healthy-screen-time-teens"], "NL": ["nji-goede-schermtijd"], "SST": ["sst-tf-god-skaermtid"], "AEP": ["aep-cerebro-infantil-pantallas"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"NL": "no age given", "SST": "no age given", "AEP": "no age given"}},
  {"id": "N2", "section": "normal", "text": "Many teenagers use social media to keep in touch with friends.", "says": {"CPS": ["cps-social-media"], "RCN": ["rcn-social-media-teens"], "NL": ["nji-sociale-media-identiteit"], "SST": ["sst-tf-god-skaermtid"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-teens-social-media-ban"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"CPS": "no age given", "RCN": "Suitable for 16-18 years", "NL": "no age given", "SST": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "N3", "section": "normal", "text": "Social media can be good for teenagers in some ways and harmful in others.", "says": {"CPS": ["cps-social-media"], "RCN": ["rcn-social-media-teens"], "NL": ["nji-sociale-media-identiteit"]}, "range": {"CPS": "no age given", "RCN": "Suitable for 16-18 years", "NL": "no age given"}, "detail": {"CPS": "Good for staying connected with friends; it can also lower self-esteem and lead to comparing themselves with others.", "NL": "Effects differ from one young person to another."}},
  {"id": "G1", "section": "normal", "text": "Video games can be fun for teenagers.", "says": {"AAP": ["aap-unhealthy-video-gaming"], "RCN": ["rcn-healthy-gaming-children-teens"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "A fun and normal part of teenage life; most children and teens who play video games don't become addicted."}},
  {"id": "N4", "section": "normal", "text": "Time on screens can take time away from things teenagers need, such as sleep, being active and schoolwork.", "says": {"AAP": ["aap-teen-media-smart-safe", "aap-social-media-body-image"], "CPS": ["cps-screen-use-school-age"], "SST": ["sst-skaermbrug"], "AEP": ["aep-cerebro-infantil-pantallas"], "1177": ["1177-barn-och-skarmar"]}, "range": {"AAP": "no age given", "CPS": "no age given", "SST": "no age given", "AEP": "no age given", "1177": "no age given"}},
  {"id": "N5", "section": "normal", "text": "Social media and games are designed to keep people using them.", "says": {"AAP": ["aap-social-media-body-image", "aap-unhealthy-video-gaming"], "CPS": ["cps-social-media"], "UNICEF": ["unicef-teens-screen-time"]}, "range": {"AAP": "no age given", "CPS": "no age given", "UNICEF": "no age given"}},
  {"id": "T1", "section": "time", "text": "Set limits on how much time your teenager spends on screens for fun.", "says": {"NHS": ["nhs-healthy-weight-children"], "AAP": ["aap-sextortion"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-healthy-screen-time-teens"], "NL": ["nji-goede-schermtijd"], "SST": ["sst-skaermbrug"], "AEP": ["aep-pantallas-2025"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-untangle-from-the-web"], "KH": ["kidshealth-screen-time-tips"], "WHO": ["who-pa-sedentary-2020"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given", "AEP": "De 13 a 16 años", "HPB": "no age given"}, "detail": {"NHS": "There's no hard and fast rule, but experts say no more than 2 hours a day.", "AAP": "A family media plan that limits screen time.", "CPS": "Manage screen use through plans, rules and limits.", "RCN": "Time limits are fine as part of family rules, to leave time for activity, sleep and study.", "NL": "The Dutch guideline gives up to 3 hours a day in total from 12; it notes that Australia and the US advise up to 2 hours.", "SST": "No more than 1 to 2 hours a day of free time on screens, depending on age (5 to 17); less is better.", "AEP": "At most 2 hours a day at 13 to 16, including time at school.", "1177": "No more than 2 to 3 hours a day at 13 to 18 (Sweden's Public Health Agency).", "HPB": "Negotiate how long your teenager can be online, and be firm about it.", "KH": "Discuss a healthy time limit with your child.", "WHO": "Limit time spent sitting still, particularly screen time for fun (5 to 17 years; no number given)."}, "note": "The Netherlands Youth Institute and Denmark's health authority add that what a teenager does on screens, and when, matters more than how long."},
  {"id": "T2", "section": "time", "text": "Screen time for schoolwork doesn't count towards these limits.", "says": {"NL": ["nji-goede-schermtijd", "nji-regels-mediagebruik"], "SST": ["sst-skaermbrug"], "1177": ["1177-barn-och-skarmar"]}, "range": {"NL": "no age given", "1177": "no age given"}, "detail": {"SST": "Its limit is for free time."}, "note": "The Spanish Paediatric Association's 2 hours a day at 13 to 16 includes time at school."},
  {"id": "T3", "section": "time", "text": "Help your teenager balance screens with sleep, being active, schoolwork and time with family and friends.", "says": {"AAP": ["aap-unhealthy-video-gaming"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-healthy-screen-time-teens"], "NL": ["nji-goede-schermtijd"], "SST": ["sst-tf-god-skaermtid", "sst-skaermbrug"], "AEP": ["aep-cerebro-infantil-pantallas"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-teens-screen-time"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "no age given", "CPS": "no age given", "NL": "no age given", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "T7", "section": "time", "text": "Help your teenager learn to manage their own screen time.", "says": {"AAP": ["aap-5cs-older-teens"], "RCN": ["rcn-managing-screen-time-teens"], "SST": ["sst-tf-skaermvaner-aftenen"], "1177": ["1177-barn-och-skarmar"]}, "range": {"AAP": "The older teen years (ages 15 to 17)", "SST": "no age given"}, "detail": {"AAP": "For example with do-not-disturb or focus mode (15 to 17).", "RCN": "Agreeing on sessions with a clear end makes it easier for teenagers to limit screen time themselves.", "SST": "Show that you trust them to manage their own screen use.", "1177": "Look at the phone's screen-time figures together and talk about what might need to change (13 to 18)."}},
  {"id": "R1", "section": "rules", "text": "Make family rules or a media plan together with your teenager.", "says": {"AAP": ["aap-5cs-older-teens", "aap-social-media-body-image"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-healthy-screen-time-teens"], "NL": ["nji-goede-schermtijd"], "SST": ["sst-tf-god-skaermtid"], "AEP": ["aep-cerebro-infantil-pantallas", "aep-ciberacoso-prevencion"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-safe-online"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "no age given", "CPS": "no age given", "SST": "no age given", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "Include your teenager's ideas on which rules the family will focus on (15 to 17).", "SST": "You decide as the parent, but rules are more likely to be kept if everyone is heard."}},
  {"id": "R2", "section": "rules", "text": "Explain the reasons for your screen rules.", "says": {"NL": ["nji-regels-mediagebruik"], "SST": ["sst-tf-god-skaermtid", "sst-tf-skaermvaner-aftenen"]}, "range": {"NL": "no age given", "SST": "no age given"}, "detail": {"NL": "Teenagers need more say in the rules, and more explanation."}},
  {"id": "R3", "section": "rules", "text": "Rules work best when the whole family follows them, parents included.", "says": {"AAP": ["aap-5cs-older-teens"], "CPS": ["cps-social-media"], "RCN": ["rcn-healthy-screen-time-teens", "rcn-social-media-teens"], "NL": ["nji-regels-mediagebruik"], "SST": ["sst-tf-god-skaermtid", "sst-skaermbrug"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-teens-screen-time", "unicef-teens-social-media-ban"]}, "range": {"AAP": "The older teen years (ages 15 to 17)", "CPS": "no age given", "NL": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "R4", "section": "rules", "text": "Review your screen rules regularly, and change them when needed.", "says": {"CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-managing-screen-time-teens"], "NL": ["nji-regels-mediagebruik"], "SST": ["sst-skaermbrug"], "1177": ["1177-barn-och-skarmar"]}, "range": {"CPS": "no age given", "NL": "no age given", "1177": "no age given"}, "detail": {"RCN": "Every few months, or when a new device comes into the home."}},
  {"id": "R5", "section": "rules", "text": "Agree what happens if screen rules are broken, and follow through.", "says": {"RCN": ["rcn-managing-screen-time-teens"], "NL": ["nji-regels-mediagebruik"], "HPB": ["hpb-untangle-from-the-web"]}, "range": {"NL": "no age given", "HPB": "no age given"}, "detail": {"RCN": "For example, losing the phone for 2 nights after using it late at night against an agreed curfew.", "NL": "For example, handing in the phone; explain why."}},
  {"id": "R6", "section": "rules", "text": "Keep mealtimes free of phones and screens.", "says": {"AAP": ["aap-5cs-older-teens", "aap-teen-media-smart-safe"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-healthy-screen-time-teens"], "NL": ["nji-goede-schermtijd"], "SST": ["sst-skaermbrug"], "1177": ["1177-barn-och-skarmar"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "no age given", "CPS": "no age given", "1177": "no age given"}},
  {"id": "R9", "section": "rules", "text": "Help your teenager keep their phone and social media from interrupting schoolwork.", "says": {"AAP": ["aap-5cs-older-teens", "aap-teen-media-smart-safe"], "CPS": ["cps-screen-use-school-age"], "SST": ["sst-tf-god-skaermtid"], "UNICEF": ["unicef-teens-social-media-ban"]}, "range": {"AAP": "no age given", "CPS": "no age given", "SST": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "For example with do-not-disturb or focus mode in class and during homework (15 to 17).", "CPS": "Discourage using more than one screen at a time, especially during homework.", "UNICEF": "For example by silencing notifications when studying."}},
  {"id": "B1", "section": "rules", "text": "Keep phones and other devices out of your teenager's bedroom overnight.", "says": {"NHS": ["nhs-healthy-weight-children"], "AAP": ["aap-5cs-older-teens", "aap-teen-media-smart-safe"], "CPS": ["cps-screen-use-school-age", "cps-social-media"], "RCN": ["rcn-healthy-screen-time-teens", "rcn-screen-time-sleep"], "NL": ["nji-regels-mediagebruik"], "SST": ["sst-tf-skaermvaner-aftenen"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-teens-social-media-ban"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given", "NL": "no age given", "SST": "no age given", "1177": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "Charge devices outside the bedroom; putting a phone on silent isn't enough. If an older teen uses the phone as an alarm, plugging it in across the room may help (15 to 17).", "RCN": "Then your teenager can't stay up late gaming or messaging friends.", "NL": "An example rule for teenagers: phones stay in the living room in the evening and at night."}, "note": "The sleep topic covers screens before bed."},
  {"id": "B2", "section": "rules", "text": "Use an ordinary alarm clock instead of a phone.", "says": {"SST": ["sst-skaermbrug"], "1177": ["1177-barn-och-skarmar"]}, "range": {"1177": "no age given"}},
  {"id": "N8", "section": "social", "text": "Social media can make some teenagers unhappy with how they look.", "says": {"AAP": ["aap-teen-media-smart-safe", "aap-social-media-body-image"], "SST": ["sst-skaermbrug"], "AEP": ["aep-cerebro-infantil-pantallas"], "1177": ["1177-barn-och-skarmar"]}, "range": {"AAP": "no age given", "AEP": "no age given", "1177": "no age given"}, "detail": {"SST": "Girls are on social media the most and can be especially vulnerable to comparing themselves with others (5 to 17)."}},
  {"id": "S1", "section": "social", "text": "Think about holding off on giving your teenager a smartphone with full access to the internet and apps.", "says": {"AEP": ["aep-pantallas-2025", "aep-cerebro-infantil-pantallas"], "UNICEF": ["unicef-teens-social-media-mh"]}, "range": {"AEP": "no age given", "UNICEF": "no age given"}, "detail": {"AEP": "At 13 to 16, limit internet access and delay a first smartphone.", "UNICEF": "One psychologist's advice on UNICEF's site: start with a phone without a browser or social media apps, and hold off on social media until your teenager can't keep up with friends without it."}, "note": "Sweden's 1177 reports its Public Health Agency's advice to wait until 13 before a child's first smartphone."},
  {"id": "S2", "section": "social", "text": "Help your teenager choose apps, games and shows that suit their age.", "says": {"CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-healthy-gaming-children-teens"], "NL": ["nji-goede-schermtijd"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-safe-online"]}, "range": {"CPS": "no age given", "NL": "no age given", "1177": "no age given", "UNICEF": "no age given"}, "detail": {"RCN": "You could follow the official ratings for video games.", "1177": "Follow the age limits for apps, games and films."}},
  {"id": "C1", "section": "social", "text": "Take an interest in what your teenager does online, and talk with them about it.", "says": {"AAP": ["aap-social-media-body-image"], "CPS": ["cps-social-media"], "RCN": ["rcn-internet-safety-teens", "rcn-social-media-teens"], "NL": ["nji-goede-schermtijd"], "SST": ["sst-tf-god-skaermtid", "sst-tf-digitale-verden"], "AEP": ["aep-ciberacoso-prevencion"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-teens-screen-time", "unicef-online-privacy"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "no age given", "CPS": "no age given", "SST": "no age given", "AEP": "no age given", "UNICEF": "no age given"}, "detail": {"RCN": "Ask them to explain the apps, games and content they're interested in.", "UNICEF": "Ask them to teach you about their favourite platform."}},
  {"id": "C2", "section": "social", "text": "Talk with your teenager about life online without judging or criticising.", "says": {"AAP": ["aap-5cs-older-teens", "aap-social-media-body-image"], "RCN": ["rcn-social-media-teens"], "SST": ["sst-tf-digitale-verden", "sst-skaermbrug"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-online-privacy"]}, "range": {"AAP": "no age given", "RCN": "Suitable for 16-18 years", "UNICEF": "no age given"}},
  {"id": "C3", "section": "social", "text": "Sometimes watch, play or go online together.", "says": {"AAP": ["aap-5cs-older-teens", "aap-unhealthy-video-gaming"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-healthy-gaming-children-teens"], "NL": ["nji-goede-schermtijd"], "SST": ["sst-tf-god-skaermtid"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-peer-pressure-media"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "no age given", "CPS": "no age given", "NL": "no age given", "SST": "no age given", "1177": "no age given", "HPB": "no age given"}},
  {"id": "C5", "section": "social", "text": "Ask your teenager how what they see and do online makes them feel.", "says": {"AAP": ["aap-social-media-body-image"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-teens-screen-time"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "C4", "section": "social", "text": "Help your teenager see that what people show online isn't always real life.", "says": {"AAP": ["aap-teen-media-smart-safe", "aap-social-media-body-image"], "CPS": ["cps-social-media"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-peer-pressure-media"]}, "range": {"AAP": "no age given", "CPS": "no age given", "1177": "no age given", "HPB": "no age given"}, "detail": {"HPB": "Including unrealistic messages about body image."}},
  {"id": "C6", "section": "social", "text": "Help your teenager control what they see, for example by unfollowing or hiding content that upsets them.", "says": {"AAP": ["aap-5cs-older-teens", "aap-social-media-body-image"], "CPS": ["cps-social-media"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-teens-social-media-ban"]}, "range": {"AAP": "no age given", "CPS": "no age given", "1177": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "For example with the \"I'm not interested\" button, word filters or turning off recommended content (15 to 17).", "CPS": "For example with filters on search engines."}},
  {"id": "C8", "section": "social", "text": "Help your teenager judge whether what they see online is true.", "says": {"AAP": ["aap-5cs-older-teens"], "RCN": ["rcn-internet-safety-teens"], "SST": ["sst-skaermbrug"], "UNICEF": ["unicef-safe-online"]}, "range": {"AAP": "The older teen years (ages 15 to 17)", "UNICEF": "no age given"}},
  {"id": "G3", "section": "social", "text": "Talk with your teenager about the games they play and who they play with online.", "says": {"RCN": ["rcn-healthy-gaming-children-teens"], "SST": ["sst-tf-god-skaermtid", "sst-skaermbrug"], "AEP": ["aep-ciberacoso-prevencion"]}, "range": {"AEP": "no age given"}},
  {"id": "Y1", "section": "you", "text": "Set a good example with your own screen use.", "says": {"NHS": ["nhs-healthy-weight-children"], "AAP": ["aap-unhealthy-video-gaming"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-healthy-screen-time-teens", "rcn-internet-safety-teens"], "NL": ["nji-goede-schermtijd"], "SST": ["sst-tf-god-skaermtid", "sst-skaermbrug"], "AEP": ["aep-pantallas-2025", "aep-cerebro-infantil-pantallas"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-untangle-from-the-web"], "UNICEF": ["unicef-teens-screen-time"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given", "AEP": "no age given", "1177": "no age given", "HPB": "no age given", "UNICEF": "no age given"}},
  {"id": "Y2", "section": "you", "text": "Put your phone away when you're spending time with your teenager.", "says": {"AAP": ["aap-5cs-older-teens"], "RCN": ["rcn-internet-safety-teens"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-untangle-from-the-web"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"AAP": "The older teen years (ages 15 to 17)", "1177": "no age given", "HPB": "no age given"}, "detail": {"AAP": "For example in the car and at meals (15 to 17).", "1177": "For example when you eat together."}},
  {"id": "Y3", "section": "you", "text": "Think before you share photos or other things about your teenager online.", "says": {"CPS": ["cps-social-media"], "RCN": ["rcn-internet-safety-teens"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-safe-online"]}, "range": {"CPS": "no age given", "1177": "no age given", "UNICEF": "no age given"}, "detail": {"CPS": "Ask your child first.", "RCN": "Ask your teenager first."}},
  {"id": "N9", "section": "online", "text": "Teenagers can come across upsetting or harmful content online, such as violence or sexual content.", "says": {"CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-internet-safety-teens"], "AEP": ["aep-cerebro-infantil-pantallas"], "1177": ["1177-barn-och-skarmar"]}, "safety": true, "range": {"CPS": "no age given", "AEP": "no age given", "1177": "no age given"}},
  {"id": "O14", "section": "online", "text": "Tell your teenager to come to you or another trusted adult if anything online worries or upsets them.", "says": {"AAP": ["aap-teen-media-smart-safe", "aap-sextortion"], "CPS": ["cps-social-media"], "RCN": ["rcn-healthy-screen-time-teens", "rcn-social-media-teens"], "AEP": ["aep-ciberacoso-prevencion"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-online-privacy", "unicef-safe-online"]}, "safety": true, "range": {"AAP": "no age given", "CPS": "no age given", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "O15", "section": "online", "text": "If something goes wrong online, stay calm and don't blame your teenager.", "says": {"HSE": ["hse-cyberbullying"], "AAP": ["aap-5cs-older-teens", "aap-sextortion"], "CPS": ["cps-social-media"], "RCN": ["rcn-cyberbullying-helping"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-cyberbullying"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "1177": "no age given", "UNICEF": "no age given"}, "detail": {"CPS": "Your top priority is working with them to fix it.", "1177": "Say you'll help, whatever part your child played."}},
  {"id": "O19", "section": "online", "text": "Avoid taking away your teenager's phone or internet when they tell you about a problem online: they may stop telling you.", "says": {"AAP": ["aap-5cs-older-teens", "aap-cyberbullying"], "RCN": ["rcn-cyberbullying-helping"], "UNICEF": ["unicef-teens-social-media-mh"]}, "range": {"AAP": "no age given", "UNICEF": "no age given"}, "detail": {"UNICEF": "One psychologist's advice on UNICEF's site: hear them out first; consequences can come later."}},
  {"id": "O1", "section": "online", "text": "Remind your teenager that people online aren't always who they say they are.", "says": {"AAP": ["aap-teen-media-smart-safe", "aap-sextortion"], "RCN": ["rcn-internet-safety-teens"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-safe-online"]}, "safety": true, "range": {"AAP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "O2", "section": "online", "text": "Teach your teenager to accept friend requests only from people they know in real life.", "says": {"AAP": ["aap-sextortion"], "CPS": ["cps-social-media"], "RCN": ["rcn-social-media-teens"], "AEP": ["aep-ciberacoso-prevencion"], "UNICEF": ["unicef-safe-online"]}, "safety": true, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "Suitable for 16-18 years", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "O3", "section": "online", "text": "Teach your teenager never to meet someone they know only from online without telling you first.", "says": {"RCN": ["rcn-healthy-gaming-children-teens"], "AEP": ["aep-ciberacoso-prevencion"]}, "safety": true, "range": {"AEP": "no age given"}, "detail": {"RCN": "Only with a trusted adult there."}},
  {"id": "O4", "section": "online", "text": "Teach your teenager not to share personal details online, such as their address or date of birth.", "says": {"CPS": ["cps-social-media"], "RCN": ["rcn-internet-safety-teens", "rcn-social-media-teens", "rcn-healthy-gaming-children-teens"], "AEP": ["aep-ciberacoso-prevencion"], "UNICEF": ["unicef-safe-online"], "KH": ["kidshealth-screen-time-tips"]}, "safety": true, "range": {"CPS": "no age given", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "O5", "section": "online", "text": "Teach your teenager not to share passwords, even with friends.", "says": {"AAP": ["aap-sextortion"], "CPS": ["cps-social-media"], "RCN": ["rcn-social-media-teens"], "UNICEF": ["unicef-online-privacy", "unicef-safe-online"]}, "safety": true, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "Suitable for 16-18 years", "UNICEF": "no age given"}},
  {"id": "O6", "section": "online", "text": "Check the privacy and safety settings on your teenager's apps and devices, together.", "says": {"AAP": ["aap-sextortion"], "CPS": ["cps-screen-use-school-age", "cps-social-media"], "RCN": ["rcn-internet-safety-teens", "rcn-social-media-teens"], "UNICEF": ["unicef-online-privacy"]}, "safety": true, "range": {"AAP": "no age given", "CPS": "no age given", "UNICEF": "no age given"}, "detail": {"CPS": "Make sure they aren't sharing their birthdate or location; turn off location tags on photos.", "RCN": "Including location settings; your teenager may know more than you about them."}},
  {"id": "O11", "section": "online", "text": "Teach your teenager to think before posting: what goes online can stay there and be seen by others.", "says": {"AAP": ["aap-teen-media-smart-safe"], "CPS": ["cps-social-media"], "RCN": ["rcn-internet-safety-teens"], "AEP": ["aep-ciberacoso-prevencion"], "UNICEF": ["unicef-online-privacy", "unicef-safe-online"]}, "safety": true, "range": {"AAP": "no age given", "CPS": "no age given", "AEP": "no age given", "UNICEF": "no age given"}, "detail": {"CPS": "Posts aren't temporary, whatever the app says: people can take screenshots.", "RCN": "Anything made public should be OK for future employers to see."}},
  {"id": "O13", "section": "online", "text": "Teach your teenager to ask before posting or forwarding photos of other people.", "says": {"AAP": ["aap-teen-media-smart-safe"], "CPS": ["cps-social-media"], "RCN": ["rcn-social-media-teens"], "UNICEF": ["unicef-safe-online"]}, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "Suitable for 16-18 years", "UNICEF": "no age given"}},
  {"id": "O16", "section": "online", "text": "Parental controls can help you manage what your teenager sees and does online.", "says": {"AAP": ["aap-sextortion"], "CPS": ["cps-social-media"], "AEP": ["aep-pantallas-2025"], "HPB": ["hpb-untangle-from-the-web"], "UNICEF": ["unicef-online-privacy"], "KH": ["kidshealth-screen-time-tips"]}, "safety": true, "range": {"AAP": "no age given", "CPS": "no age given", "AEP": "De 13 a 16 años", "HPB": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "They won't do the whole job: keep talking with your teenager about the dangers.", "AEP": "At 13 to 16, an adult should supervise, at least with control tools."}, "note": "Raising Children Network's teen online safety page advises against filters and other online safety tools: teenagers may not learn the skills to avoid inappropriate content, and may take risks when they go online without them."},
  {"id": "O17", "section": "online", "text": "Stay aware of what your teenager does online.", "says": {"AAP": ["aap-5cs-older-teens"], "RCN": ["rcn-internet-safety-teens"], "AEP": ["aep-pantallas-2025", "aep-ciberacoso-prevencion"], "UNICEF": ["unicef-online-privacy"]}, "range": {"AAP": "The older teen years (ages 15 to 17)", "AEP": "no age given", "UNICEF": "no age given"}, "note": "The Canadian Paediatric Society and Singapore's Health Promotion Board add: if you follow your teenager's accounts or check their browsing, be open with them about it."},
  {"id": "O18", "section": "online", "text": "Give your teenager more independence online as they show they can handle it.", "says": {"AAP": ["aap-5cs-older-teens"], "RCN": ["rcn-internet-safety-teens"], "AEP": ["aep-ciberacoso-prevencion"], "UNICEF": ["unicef-online-privacy", "unicef-cyberbullying"]}, "range": {"AAP": "The older teen years (ages 15 to 17)", "AEP": "no age given", "UNICEF": "no age given"}, "detail": {"AEP": "Supervise without being intrusive, taking their age into account.", "UNICEF": "Respect their need for some privacy while staying involved (14 to 18)."}},
  {"id": "O20", "section": "online", "text": "Talk with your teenager about being respectful online.", "says": {"AAP": ["aap-teen-media-smart-safe", "aap-cyberbullying"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-social-media-teens", "rcn-healthy-gaming-children-teens"], "NL": ["nji-regels-mediagebruik"], "SST": ["sst-skaermbrug"], "1177": ["1177-barn-och-skarmar"], "UNICEF": ["unicef-safe-online"]}, "range": {"AAP": "no age given", "CPS": "no age given", "NL": "no age given", "1177": "no age given", "UNICEF": "no age given"}, "detail": {"RCN": "Would I say or do this face to face?"}},
  {"id": "X1", "section": "images", "text": "Talk with your teenager about not sending private photos or videos: once sent, they can be forwarded or misused.", "says": {"AAP": ["aap-sextortion"], "RCN": ["rcn-internet-safety-teens"], "AEP": ["aep-ciberacoso-prevencion"], "UNICEF": ["unicef-online-privacy"]}, "safety": true, "range": {"AAP": "no age given", "AEP": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "Pause before sending anything private or intimate to anyone, including real-life friends."}},
  {"id": "X2", "section": "images", "text": "Warn your teenager that some people online try to persuade young people to send photos or videos of themselves.", "says": {"AAP": ["aap-teen-media-smart-safe", "aap-sextortion"], "CPS": ["cps-social-media"], "RCN": ["rcn-internet-safety-teens"]}, "safety": true, "range": {"AAP": "no age given", "CPS": "no age given"}},
  {"id": "X3", "section": "images", "text": "Warn your teenager about sextortion: someone gets an intimate image, then threatens to share it to get more images or money.", "says": {"AAP": ["aap-sextortion"]}, "safety": true, "range": {"AAP": "no age given"}},
  {"id": "N7", "section": "bullying", "text": "Cyberbullying can happen at any time of day, even at home.", "says": {"AAP": ["aap-cyberbullying"], "NL": ["nji-online-pesten"], "AEP": ["aep-cerebro-infantil-pantallas"]}, "range": {"AAP": "no age given", "NL": "no age given", "AEP": "no age given"}},
  {"id": "CB1", "section": "bullying", "text": "If your teenager is bullied online, help them block and report the people doing it.", "says": {"HSE": ["hse-cyberbullying"], "AAP": ["aap-cyberbullying"], "RCN": ["rcn-social-media-teens", "rcn-cyberbullying-helping"], "UNICEF": ["unicef-cyberbullying"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given", "UNICEF": "no age given"}},
  {"id": "CB2", "section": "bullying", "text": "Keep evidence of cyberbullying, such as screenshots.", "says": {"HSE": ["hse-cyberbullying"], "AAP": ["aap-cyberbullying"], "RCN": ["rcn-cyberbullying-helping"], "AEP": ["aep-ciberacoso-prevencion"], "UNICEF": ["unicef-cyberbullying"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "CB3", "section": "bullying", "text": "Encourage your teenager not to reply to or get back at the person bullying them online.", "says": {"HSE": ["hse-cyberbullying"], "RCN": ["rcn-cyberbullying-helping"], "AEP": ["aep-ciberacoso-prevencion"]}, "safety": true, "range": {"HSE": "no age given", "AEP": "no age given"}, "detail": {"RCN": "Responding or retaliating can make things worse."}},
  {"id": "CB4", "section": "bullying", "text": "If the cyberbullying involves someone from school, talk to the school.", "says": {"HSE": ["hse-cyberbullying"], "AAP": ["aap-cyberbullying"], "RCN": ["rcn-cyberbullying-helping"], "UNICEF": ["unicef-cyberbullying"]}, "range": {"HSE": "no age given", "AAP": "no age given", "UNICEF": "no age given"}},
  {"id": "CB5", "section": "bullying", "text": "If there are threats of harm, contact the police.", "says": {"HSE": ["hse-cyberbullying"], "AAP": ["aap-cyberbullying"], "RCN": ["rcn-cyberbullying-helping"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}},
  {"id": "O21", "section": "bullying", "text": "Encourage your teenager to tell an adult if they see someone else being bullied online.", "says": {"AAP": ["aap-teen-media-smart-safe"], "AEP": ["aep-ciberacoso-prevencion"], "UNICEF": ["unicef-cyberbullying"]}, "range": {"AAP": "no age given", "AEP": "no age given", "UNICEF": "14-18 years"}, "detail": {"UNICEF": "Encourage them to stand up for their peers (14 to 18)."}},
  {"id": "H4", "section": "help", "text": "Notice if your teenager seems upset, withdrawn or secretive after being online.", "says": {"HSE": ["hse-cyberbullying"], "UNICEF": ["unicef-safe-online", "unicef-cyberbullying"], "KH": ["kidshealth-screen-time-tips"]}, "safety": true, "range": {"HSE": "no age given", "UNICEF": "no age given"}},
  {"id": "H0", "section": "help", "text": "Screen use or gaming may be a problem if it gets in the way of sleep, school or friendships.", "says": {"AAP": ["aap-5cs-older-teens", "aap-unhealthy-video-gaming"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-healthy-gaming-children-teens"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-untangle-from-the-web"]}, "range": {"AAP": "no age given", "CPS": "no age given", "1177": "no age given", "HPB": "no age given"}},
  {"id": "H0b", "section": "help", "text": "Another sign of a problem is wanting to cut down on screens or gaming but not being able to.", "says": {"AAP": ["aap-unhealthy-video-gaming"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-untangle-from-the-web"]}, "range": {"AAP": "no age given", "1177": "no age given", "HPB": "no age given"}},
  {"id": "H0c", "section": "help", "text": "Another sign of a problem is getting very upset, irritable or angry when screen time is limited.", "says": {"AAP": ["aap-unhealthy-video-gaming"], "CPS": ["cps-screen-use-school-age"], "HPB": ["hpb-untangle-from-the-web"]}, "range": {"AAP": "no age given", "CPS": "no age given", "HPB": "no age given"}},
  {"id": "H1", "section": "help", "text": "Talk to a doctor or other professional if screen use seems to be harming your teenager or causing a lot of conflict.", "says": {"AAP": ["aap-social-media-body-image", "aap-unhealthy-video-gaming"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-healthy-gaming-children-teens"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-untangle-from-the-web"]}, "range": {"AAP": "no age given", "CPS": "no age given", "1177": "no age given", "HPB": "no age given"}, "detail": {"AAP": "Call your paediatrician if social media seems to be harming your child, or if your teenager resists cutting back on gaming.", "CPS": "Talk to your child's doctor if signs of a problem last or affect family life.", "RCN": "Start by talking with your child about their gaming.", "1177": "Contact a health centre if you argue a lot about screen time, your child is unwell, or their screen use looks like an addiction.", "HPB": "Singapore's National Addictions Management Service gives advice on cyber-addiction."}},
  {"id": "H2", "section": "help", "text": "If your teenager has been harmed or exploited online, report it to the police or a helpline.", "says": {"AAP": ["aap-sextortion"], "1177": ["1177-barn-och-skarmar"]}, "safety": true, "range": {"AAP": "no age given", "1177": "no age given"}, "detail": {"AAP": "Reassure your child they've done nothing wrong, and support them in reporting it."}},
  {"id": "H3", "section": "help", "text": "If cyberbullying leaves your teenager distressed or withdrawn, get help from a doctor or other professional.", "says": {"AAP": ["aap-cyberbullying"], "RCN": ["rcn-cyberbullying-helping"], "UNICEF": ["unicef-cyberbullying"]}, "safety": true, "range": {"AAP": "no age given", "UNICEF": "no age given"}, "detail": {"UNICEF": "If the effects don't fade within a day or two."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Screens and social media at this age", intro: "What bodies describe as usual between the 13th and 18th birthdays. Ages are given where bodies agree for only part of that time." },
  { id: "time", theme: "screens", title: "How much screen time" },
  { id: "rules", theme: "screens", title: "Family rules, screen-free times and phones at night" },
  { id: "social", theme: "screens", title: "Social media, gaming and what they see" },
  { id: "you", theme: "screens", title: "Your own screen use" },
  { id: "online", theme: "safety", title: "Staying safe online" },
  { id: "images", theme: "safety", title: "Sharing images and sextortion", intro: "Online-safety advice only. Sex and relationships are not covered here." },
  { id: "bullying", theme: "safety", title: "Cyberbullying", intro: "What to do when bullying happens online. Bullying in general is in the friends topic." },
  { id: "help", theme: "help", title: "Screens and online safety" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 13–17 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "screens", title: "Screens, social media and online safety", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [156, 216];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N1": {"RCN": [[144, 216]], "NL": [null], "SST": [null], "AEP": [null], "KH": [[0, 216]]},
  "N2": {"CPS": [null], "RCN": [[192, 228]], "NL": [null], "SST": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "N3": {"CPS": [null], "RCN": [[192, 228]], "NL": [null]},
  "G1": {"AAP": [null], "RCN": [[36, 216]]},
  "N4": {"AAP": [null], "CPS": [null], "SST": [null], "AEP": [null], "1177": [null]},
  "N5": {"AAP": [null], "CPS": [null], "UNICEF": [null]},
  "T1": {"NHS": [null], "AAP": [null], "CPS": [null], "RCN": [[144, 216]], "NL": [[144, 216]], "SST": [[60, 216]], "AEP": [[156, 204]], "1177": [[156, 228]], "HPB": [null], "KH": [[0, 216]], "WHO": [[60, 216]]},
  "T2": {"NL": [null], "SST": [[60, 216]], "1177": [null]},
  "T3": {"AAP": [null], "CPS": [null], "RCN": [[144, 216]], "NL": [null], "SST": [[60, 216], null], "AEP": [null], "1177": [[156, 228]], "UNICEF": [null], "KH": [[0, 216]]},
  "T7": {"AAP": [[180, 216]], "RCN": [[144, 216]], "SST": [null], "1177": [[156, 228]]},
  "R1": {"AAP": [[180, 216], null], "CPS": [null], "RCN": [[144, 216]], "NL": [[144, 216]], "SST": [null], "AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "R2": {"NL": [null], "SST": [null]},
  "R3": {"AAP": [[180, 216]], "CPS": [null], "RCN": [[144, 216], [192, 228]], "NL": [null], "SST": [[60, 216], null], "1177": [null], "UNICEF": [null]},
  "R4": {"CPS": [null], "RCN": [[144, 216]], "NL": [null], "SST": [[60, 216]], "1177": [null]},
  "R5": {"RCN": [[144, 216]], "NL": [null], "HPB": [null]},
  "R6": {"AAP": [[180, 216], null], "CPS": [null], "RCN": [[144, 216]], "NL": [[144, 216]], "SST": [[60, 216]], "1177": [null], "KH": [[0, 216]]},
  "R9": {"AAP": [[180, 216], null], "CPS": [null], "SST": [null], "UNICEF": [null]},
  "B1": {"NHS": [null], "AAP": [[180, 216], null], "CPS": [null], "RCN": [[36, 216], [144, 216]], "NL": [null], "SST": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "B2": {"SST": [[60, 216]], "1177": [null]},
  "N8": {"AAP": [null], "SST": [[60, 216]], "AEP": [null], "1177": [null]},
  "S1": {"AEP": [[156, 204], null], "UNICEF": [null]},
  "S2": {"CPS": [null], "RCN": [[36, 216]], "NL": [null], "1177": [null], "UNICEF": [null]},
  "C1": {"AAP": [null], "CPS": [null], "RCN": [[144, 216], [192, 228]], "NL": [[144, 216]], "SST": [null], "AEP": [null], "1177": [[156, 228]], "UNICEF": [null], "KH": [[0, 216]]},
  "C2": {"AAP": [[180, 216], null], "RCN": [[192, 228]], "SST": [[60, 216], null], "1177": [[156, 228]], "UNICEF": [null]},
  "C3": {"AAP": [[180, 216], null], "CPS": [null], "RCN": [[36, 216]], "NL": [null], "SST": [null], "1177": [null], "HPB": [null], "KH": [[0, 216]]},
  "C5": {"AAP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "C4": {"AAP": [null], "CPS": [null], "1177": [null], "HPB": [null]},
  "C6": {"AAP": [[180, 216], null], "CPS": [null], "1177": [null], "UNICEF": [null]},
  "C8": {"AAP": [[180, 216]], "RCN": [[144, 216]], "SST": [[60, 216]], "UNICEF": [null]},
  "G3": {"RCN": [[36, 216]], "SST": [[60, 216], null], "AEP": [null]},
  "Y1": {"NHS": [null], "AAP": [null], "CPS": [null], "RCN": [[144, 216]], "NL": [[144, 216]], "SST": [[60, 216], null], "AEP": [null], "1177": [null], "HPB": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "Y2": {"AAP": [[180, 216]], "RCN": [[144, 216]], "1177": [null], "HPB": [null], "KH": [[0, 216]]},
  "Y3": {"CPS": [null], "RCN": [[144, 216]], "1177": [null], "UNICEF": [null]},
  "N9": {"CPS": [null], "RCN": [[144, 216]], "AEP": [null], "1177": [null]},
  "O14": {"AAP": [null], "CPS": [null], "RCN": [[144, 216], [192, 228]], "AEP": [null], "1177": [[156, 228], null], "UNICEF": [null]},
  "O15": {"HSE": [null], "AAP": [[180, 216], null], "CPS": [null], "RCN": [[96, 216]], "1177": [null], "UNICEF": [null]},
  "O19": {"AAP": [[180, 216], null], "RCN": [[96, 216]], "UNICEF": [null]},
  "O1": {"AAP": [null], "RCN": [[144, 216]], "1177": [null], "UNICEF": [null]},
  "O2": {"AAP": [null], "CPS": [null], "RCN": [[192, 228]], "AEP": [null], "UNICEF": [null]},
  "O3": {"RCN": [[36, 216]], "AEP": [null]},
  "O4": {"CPS": [null], "RCN": [[36, 216], [144, 216], [192, 228]], "AEP": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "O5": {"AAP": [null], "CPS": [null], "RCN": [[192, 228]], "UNICEF": [null]},
  "O6": {"AAP": [null], "CPS": [null], "RCN": [[144, 216], [192, 228]], "UNICEF": [null]},
  "O11": {"AAP": [null], "CPS": [null], "RCN": [[144, 216]], "AEP": [null], "UNICEF": [null]},
  "O13": {"AAP": [null], "CPS": [null], "RCN": [[192, 228]], "UNICEF": [null]},
  "O16": {"AAP": [null], "CPS": [null], "AEP": [[156, 204]], "HPB": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "O17": {"AAP": [[180, 216]], "RCN": [[144, 216]], "AEP": [[156, 204], null], "UNICEF": [null]},
  "O18": {"AAP": [[180, 216]], "RCN": [[144, 216]], "AEP": [null], "UNICEF": [[168, 228], null]},
  "O20": {"AAP": [null], "CPS": [null], "RCN": [[36, 216], [192, 228]], "NL": [null], "SST": [[60, 216]], "1177": [null], "UNICEF": [null]},
  "X1": {"AAP": [null], "RCN": [[144, 216]], "AEP": [null], "UNICEF": [null]},
  "X2": {"AAP": [null], "CPS": [null], "RCN": [[144, 216]]},
  "X3": {"AAP": [null]},
  "N7": {"AAP": [null], "NL": [null], "AEP": [null]},
  "CB1": {"HSE": [null], "AAP": [null], "RCN": [[96, 216], [192, 228]], "UNICEF": [null]},
  "CB2": {"HSE": [null], "AAP": [null], "RCN": [[96, 216]], "AEP": [null], "UNICEF": [null]},
  "CB3": {"HSE": [null], "RCN": [[96, 216]], "AEP": [null]},
  "CB4": {"HSE": [null], "AAP": [null], "RCN": [[96, 216]], "UNICEF": [null]},
  "CB5": {"HSE": [null], "AAP": [null], "RCN": [[96, 216]]},
  "O21": {"AAP": [null], "AEP": [null], "UNICEF": [[168, 228]]},
  "H4": {"HSE": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "H0": {"AAP": [[180, 216], null], "CPS": [null], "RCN": [[36, 216]], "1177": [null], "HPB": [null]},
  "H0b": {"AAP": [null], "1177": [null], "HPB": [null]},
  "H0c": {"AAP": [null], "CPS": [null], "HPB": [null]},
  "H1": {"AAP": [null], "CPS": [null], "RCN": [[36, 216]], "1177": [null], "HPB": [null]},
  "H2": {"AAP": [null], "1177": [null]},
  "H3": {"AAP": [null], "RCN": [[96, 216]], "UNICEF": [null]},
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
  { ref: "unicef-teens-screen-time", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-teens-social-media-ban", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-teens-social-media-mh", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-online-privacy", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-safe-online", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-cyberbullying", body: "UNICEF", flag: "no date shown" },
  { ref: "nji-goede-schermtijd", body: "NL", flag: "no date shown" },
  { ref: "nji-regels-mediagebruik", body: "NL", flag: "no date shown" },
  { ref: "nji-sociale-media-identiteit", body: "NL", flag: "no date shown" },
  { ref: "nji-online-pesten", body: "NL", flag: "no date shown" },
  { ref: "aep-cerebro-infantil-pantallas", body: "AEP", flag: "no date shown" },
  { ref: "aep-ciberacoso-prevencion", body: "AEP", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 19 Dec 2026; ledgers: project files parenting/13-18y/saved-A.tsv to saved-D.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [
  { id: "rcn-healthy-screen-time-teens", file: "rcn_healthy-screen-time-teens.html" },
  { id: "rcn-managing-screen-time-teens", file: "rcn_managing-screen-time-teens.html" },
  { id: "rcn-internet-safety-teens", file: "rcn_internet-safety-teens.html" },
  { id: "rcn-social-media-teens", file: "rcn_social-media-teens.html" },
  { id: "rcn-healthy-gaming-children-teens", file: "rcn_healthy-gaming-children-teens.html" },
  { id: "rcn-cyberbullying-helping", file: "rcn_cyberbullying-helping.html" },
  { id: "aap-5cs-older-teens", file: "aap_5cs-older-teens.html" },
  { id: "aap-teen-media-smart-safe", file: "aap_teen-media-smart-safe.html" },
  { id: "aap-social-media-body-image", file: "aap_social-media-body-image.html" },
  { id: "aap-sextortion", file: "aap_sextortion.html" },
  { id: "aap-unhealthy-video-gaming", file: "aap_unhealthy-video-gaming.html" },
  { id: "unicef-teens-screen-time", file: "unicef_teens-screen-time.html" },
  { id: "unicef-teens-social-media-ban", file: "unicef_teens-social-media-ban.html" },
  { id: "unicef-teens-social-media-mh", file: "unicef_teens-social-media-mh.html" },
  { id: "unicef-online-privacy", file: "unicef_online-privacy.html" },
  { id: "nji-sociale-media-identiteit", file: "nji_sociale-media-identiteit.html" },
  { id: "nji-online-pesten", file: "nji_online-pesten.html" },
  { id: "sst-tf-god-skaermtid", file: "sst_tf-god-skaermtid.html" },
  { id: "sst-tf-skaermvaner-aftenen", file: "sst_tf-skaermvaner-aftenen.html" },
  { id: "sst-tf-digitale-verden", file: "sst_tf-digitale-verden.html" },
  { id: "aep-cerebro-infantil-pantallas", file: "aep_cerebro-infantil-pantallas.html" },
  { id: "hpb-untangle-from-the-web", file: "hpb_untangle-from-the-web.html" },
  { id: "hpb-peer-pressure-media", file: "hpb_peer-pressure-media.html" },
  { id: "hse-cyberbullying", file: "hse_cyberbullying.html" },
];
