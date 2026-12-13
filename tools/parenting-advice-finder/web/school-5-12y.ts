// School, 5–12 years (fifth to 13th birthday): what public health and professional bodies advise parents.
// Second pass (late pages), 13 Dec 2026, by Claude (Opus 5.5, high effort), under the owner's delegation of judgement
// calls (13 Dec 2026): the first pass plus six pages saved after it. On the 5–12 years page (web/age-5-12y.ts).
// Independent check by a separate session (Opus 5.5, 13 Dec 2026; checks/school-5-12y-independent-check.md), applied
// the same day:
// F1 applied (CALLS.md 1): Brazil's general text takes the book's range and is out; S2 not shown, W3 6 to 9 years.
// F2 applied: N1 without the AAP (its line isn't about starting school); 5 to 7 years.
// F3 applied: R6 without the AAP (a lead-in sentence); 6 to 12 years.
// F4 applied: X5 without 1177 (general support list, not "start with the teacher"); Agreed by 2.
// F5 applied, with its option: M5 adds NJi and HPB (general, no age, as Brazil's counted line); whole band.
// F6 applied: L1 adds NJi; 1177's 6-7 "fun things to do" line not added (framed as fun, not as learning).
// F7 applied: H8 adds HPB. F8 applied: M3 (breakfast) shown, 5 to 8 years. F9 applied: H1 reworded to a routine.
// F10 applied: T1 adds NJi and HPB. F11 applied: N5 says "may be worried", not "often".
// F12: no change needed (as the check says). F13 not applied: sleep and active 5-12y also write "8 and 9-year-olds".
// Every tick was matched by program to the owner's copy; the exact words are in the project file
// parenting/5-12y/school-5-12y-first-pass-quotes.md. This file is generated: change
// parenting/5-12y/scripts/build_school.py and school_ev.py (project files), not this file.
// Scope: starting school, mornings, talking about the school day, after school, working with teachers, homework,
// reading and learning at home, pressure and stress (including exams), not wanting to go (school refusal), and when to
// get help. Learning difficulties are signposted only (no signpost yet: no bodies' learning-difficulty pages are
// saved). Bullying, the way to school and sleep are left to the friends, safety and sleep topics. Exams: only
// Singapore's HPB has an exam-stress page, so its advice counts only where another body agrees on the general point.
// Theme: "preschool" (themes.ts), retitled "School" on the 5–12 years page by the lead; with "normal" and "help".
// Age rule for this band (brief, 13 Dec 2026): a page counts if its range covers all of 5–12, starts inside the band
// and runs to the 13th birthday or later, or lies wholly inside it; not if it starts before the fifth birthday and
// ends inside the band. "a to b years" = [12a, 12(b+1)) months. A page with no age counts as "no age given"; a section
// with its own age heading takes that heading's range. Safeguard for wide bands (owner's decision, 6 Dec 2026):
// SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Calls (for ../DECISIONS.md; detail in the quotes file): Raising Children Network's "Starting primary school" (4-6
// years) is not counted (age rule); its learning page's sections are read by their own headings (5-8 years; pre-teens
// and teenagers to 15); the AAP's school pages give no age; Brazil's list of "dinâmicas essenciais" is read with its
// 6 to 9 years section; the CPS and AEP fears pages count with no age on school refusal points. Second pass: 1177
// "Skolfrånvaro", CPS reading, HPB exam stress (no age given), AEP school 6-11 (72, 144), NJi reading 6-12 (72, 156);
// AEP "Niños de primaria" repeats the 6-11 pages and is not cited. No "Bodies differ"
// point and no safety point. Brazil's handbook was matched against the Google Drive text view of the owner's copy
// (over the connector's download limit), so that read is not checked against its checksum.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "AAP" | "CPS" | "RCN" | "NL" | "AEP" | "1177" | "BR"
  | "HPB";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-back-to-school", "aap-ten-tips-school", "aap-problems-at-school", "aap-school-avoidance", "aap-reading-tips"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-children-and-fears", "cps-encouraging-reading"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-morning-routine", "rcn-talking-about-school", "rcn-homework", "rcn-school-refusal", "rcn-learning-school-years", "rcn-relationship-with-school", "rcn-school-age-behaviour"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-kind-6-12-lezen", "nji-kind-6-12-zelfstandigheid", "nji-kind-6-12-algemeen"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-miedos-fobias", "aep-6-11-colegio"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar", "se-1177-skolfranvaro"] },
  { code: "BR", name: "Ministry of Health (Ministério da Saúde)", country: "Brazil", refs: ["br-caderneta-crianca-7ed"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-exam-stress", "hpb-14-ways-mental-wellbeing"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "AEP", "1177", "BR"];

export type Section = "normal" | "start" | "mornings" | "after" | "teachers" | "homework" | "learning" | "stress" | "refusal" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/5-12y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N1", "section": "normal", "text": "Starting school is a big change. Children can find it exciting, hard or worrying, or all of these (agreed for 5 to 7 years).", "says": {"RCN": ["rcn-school-age-behaviour"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar"]}, "range": {"RCN": "5 to 8 years", "1177": "5 to 6 years; 6 to 7 years"}},
  {"id": "N2", "section": "normal", "text": "After a school day, your child may be tired or grumpy, or less able to do things they usually manage (agreed for 5 to 7 years).", "says": {"RCN": ["rcn-school-age-behaviour"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar"]}, "range": {"RCN": "5 to 8 years", "1177": "5 to 6 years; 6 to 7 years"}},
  {"id": "N3", "section": "normal", "text": "Your child may not tell you much about their school day (agreed for 8 and 9-year-olds).", "says": {"RCN": ["rcn-school-age-behaviour", "rcn-talking-about-school"], "1177": ["se-1177-utveckling-8-9-ar"]}, "range": {"1177": "8 to 9 years"}, "detail": {"RCN": "Summing up a whole day is hard, so \"OK\" is an easier answer."}},
  {"id": "N5", "section": "normal", "text": "A child who doesn't want to go to school may be worried about something, such as schoolwork, other children, a teacher or being away from you.", "says": {"AAP": ["aap-school-avoidance"], "RCN": ["rcn-school-refusal"], "AEP": ["aep-miedos-fobias"], "1177": ["se-1177-skolfranvaro"]}, "range": {"AAP": "no age given", "AEP": "no age given", "1177": "no age given"}, "detail": {"1177": "Children miss school for many reasons, such as not getting the help they need with schoolwork, or feeling lonely."}},
  {"id": "N6", "section": "normal", "text": "Worry about school can show up as aches and pains or feeling ill, mostly on school days.", "says": {"AAP": ["aap-school-avoidance"], "RCN": ["rcn-school-refusal"], "AEP": ["aep-6-11-colegio"], "HPB": ["hpb-exam-stress"]}, "range": {"AAP": "no age given", "AEP": "6 to 11 years", "HPB": "no age given"}, "detail": {"AAP": "For example headaches or stomach aches, usually absent at weekends.", "RCN": "They generally get better if your child is allowed to stay at home.", "AEP": "Many headaches or stomach aches when going to school can be a sign of bullying.", "HPB": "Headaches or stomach pains can be signs of stress about exams."}},
  {"id": "S3", "section": "start", "text": "Be positive about school when you talk with your child about it.", "says": {"AAP": ["aap-back-to-school"], "RCN": ["rcn-school-age-behaviour", "rcn-learning-school-years"]}, "range": {"AAP": "no age given"}},
  {"id": "M1", "section": "mornings", "text": "Have a regular routine for school days, including mornings.", "says": {"AAP": ["aap-ten-tips-school"], "RCN": ["rcn-morning-routine", "rcn-school-refusal"]}, "range": {"AAP": "no age given"}},
  {"id": "M2", "section": "mornings", "text": "Get school things ready ahead of time, so mornings are less rushed.", "says": {"AAP": ["aap-ten-tips-school"], "RCN": ["rcn-morning-routine", "rcn-school-refusal"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "Keep the things your child needs for school in one set place.", "RCN": "For example, get uniforms, lunches and school bags ready the night before."}},
  {"id": "M3", "section": "mornings", "text": "Make time for a healthy breakfast before school (agreed for 5 to 8 years).", "says": {"AAP": ["aap-back-to-school", "aap-ten-tips-school"], "RCN": ["rcn-morning-routine"]}, "range": {"AAP": "no age given", "RCN": "5 to 8 years"}},
  {"id": "M5", "section": "mornings", "text": "Encourage your child to do more for themselves, such as looking after their own school things.", "says": {"RCN": ["rcn-morning-routine"], "NL": ["nji-kind-6-12-zelfstandigheid"], "BR": ["br-caderneta-crianca-7ed"], "HPB": ["hpb-14-ways-mental-wellbeing"]}, "range": {"RCN": "5 to 8 years", "NL": "6 to 12 years", "BR": "5 to 6 years", "HPB": "no age given"}, "detail": {"NL": "For example, let your child pack their own PE kit, even if they forget something at first. A list of things to remember, such as for packing the school bag, can help.", "HPB": "Give your child manageable tasks to do by themselves."}},
  {"id": "T1", "section": "after", "text": "Talk with your child about their school day, and show you're interested.", "says": {"AAP": ["aap-ten-tips-school"], "RCN": ["rcn-talking-about-school", "rcn-learning-school-years"], "NL": ["nji-kind-6-12-algemeen"], "BR": ["br-caderneta-crianca-7ed"], "HPB": ["hpb-14-ways-mental-wellbeing"]}, "range": {"AAP": "no age given", "NL": "6 to 12 years", "BR": "6 to 9 years", "HPB": "no age given"}},
  {"id": "T2", "section": "after", "text": "Don't press your child with lots of questions: they may not be ready to talk straight away.", "says": {"RCN": ["rcn-talking-about-school"], "1177": ["se-1177-skolfranvaro"]}, "range": {"1177": "no age given"}, "detail": {"RCN": "Lots of questions straight after school can be overwhelming.", "1177": "Your child may not know why something is hard, or be able to explain it. Be there when they want to talk."}},
  {"id": "A1", "section": "after", "text": "After school, give your child time to rest and unwind before other activities (agreed for 5 to 7 years).", "says": {"RCN": ["rcn-school-age-behaviour"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar"]}, "range": {"RCN": "5 to 8 years", "1177": "5 to 6 years; 6 to 7 years"}, "detail": {"1177": "You may need to cut back on activities while your child is going through big changes."}},
  {"id": "L2", "section": "after", "text": "Make sure your child has free time to play and rest.", "says": {"RCN": ["rcn-learning-school-years"], "AEP": ["aep-6-11-colegio"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"AEP": "6 to 11 years", "1177": "5 to 6 years; 8 to 9 years; 10 to 12 years", "BR": "6 to 9 years"}, "detail": {"AEP": "Take care not to overload your child with after-school activities.", "1177": "Too much booked time isn't good for children and can lead to stress.", "BR": "Don't fill all your child's time with scheduled activities."}},
  {"id": "W1", "section": "teachers", "text": "Build a good relationship with your child's teacher and keep in touch.", "says": {"AAP": ["aap-ten-tips-school"], "RCN": ["rcn-learning-school-years", "rcn-relationship-with-school"], "AEP": ["aep-6-11-colegio"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"AAP": "no age given", "AEP": "6 to 11 years", "BR": "6 to 9 years"}},
  {"id": "W2", "section": "teachers", "text": "Let the teacher know about anything that may be affecting your child, such as a death or separation in the family.", "says": {"AAP": ["aap-problems-at-school"], "RCN": ["rcn-relationship-with-school"]}, "range": {"AAP": "no age given"}},
  {"id": "W3", "section": "teachers", "text": "Take part in your child's school life where you can (agreed for 6 to 9 years).", "says": {"RCN": ["rcn-relationship-with-school"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"BR": "6 to 9 years"}},
  {"id": "W4", "section": "teachers", "text": "If there's a problem, talk with the teacher early, before it grows.", "says": {"AAP": ["aap-ten-tips-school", "aap-problems-at-school"], "RCN": ["rcn-homework", "rcn-relationship-with-school"]}, "range": {"AAP": "no age given"}},
  {"id": "H1", "section": "homework", "text": "Have a regular routine for homework.", "says": {"AAP": ["aap-back-to-school", "aap-ten-tips-school"], "RCN": ["rcn-homework", "rcn-learning-school-years"]}, "range": {"AAP": "no age given"}},
  {"id": "H2", "section": "homework", "text": "Give your child a set place to do homework, where they can work in peace.", "says": {"AAP": ["aap-back-to-school", "aap-ten-tips-school"], "RCN": ["rcn-homework"], "1177": ["se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "HPB": ["hpb-exam-stress"]}, "range": {"AAP": "no age given", "1177": "8 to 9 years; 10 to 12 years", "HPB": "no age given"}, "detail": {"RCN": "Younger children often work best at the kitchen table, where you can help; older children may need their own quiet space.", "HPB": "For example, a quiet space at home for revising."}},
  {"id": "H3", "section": "homework", "text": "Keep the TV and other screens off during homework time.", "says": {"AAP": ["aap-back-to-school"], "RCN": ["rcn-homework"]}, "range": {"AAP": "no age given"}},
  {"id": "H4", "section": "homework", "text": "Short breaks during homework help.", "says": {"AAP": ["aap-back-to-school"], "RCN": ["rcn-homework"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "For example, to stretch for a few minutes.", "RCN": "Young children can concentrate for about 15 minutes before they need a brief break."}},
  {"id": "H6", "section": "homework", "text": "Help your child get organised with homework, for example by breaking big tasks into steps or using a checklist.", "says": {"AAP": ["aap-back-to-school"], "RCN": ["rcn-homework", "rcn-learning-school-years"], "HPB": ["hpb-exam-stress"]}, "range": {"AAP": "no age given", "HPB": "no age given"}, "detail": {"HPB": "Before exams, help your child make a revision plan and start early."}},
  {"id": "H7", "section": "homework", "text": "If you're worried about the homework your child gets, such as how much there is, talk to their teacher.", "says": {"AAP": ["aap-back-to-school"], "RCN": ["rcn-homework"]}, "range": {"AAP": "no age given"}},
  {"id": "R1", "section": "learning", "text": "Keep reading with your child and to them, even after they can read on their own.", "says": {"AAP": ["aap-ten-tips-school", "aap-reading-tips"], "CPS": ["cps-encouraging-reading"], "RCN": ["rcn-learning-school-years"], "NL": ["nji-kind-6-12-lezen"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "5 to 8 years", "NL": "6 to 12 years", "BR": "6 to 9 years"}},
  {"id": "R6", "section": "learning", "text": "Encourage your child to read for themselves (agreed for 6 to 12 years).", "says": {"RCN": ["rcn-homework"], "NL": ["nji-kind-6-12-lezen"], "1177": ["se-1177-utveckling-8-9-ar"]}, "range": {"NL": "6 to 12 years", "1177": "8 to 9 years"}},
  {"id": "R3", "section": "learning", "text": "All kinds of reading are good, including comics and magazines (agreed for 6 to 12 years).", "says": {"AAP": ["aap-reading-tips"], "NL": ["nji-kind-6-12-lezen"], "1177": ["se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"]}, "range": {"AAP": "no age given", "NL": "6 to 12 years", "1177": "8 to 9 years; 10 to 12 years"}},
  {"id": "R4", "section": "learning", "text": "Let your child see you reading.", "says": {"AAP": ["aap-ten-tips-school", "aap-reading-tips"], "CPS": ["cps-encouraging-reading"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"AAP": "no age given", "CPS": "no age given", "BR": "6 to 9 years"}},
  {"id": "R7", "section": "learning", "text": "Play rhyming and word games with your child (agreed for 5 to 8 years).", "says": {"RCN": ["rcn-learning-school-years"], "NL": ["nji-kind-6-12-lezen"], "1177": ["se-1177-utveckling-6-7-ar"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"RCN": "5 to 8 years", "NL": "6 to 12 years", "1177": "6 to 7 years", "BR": "5 to 6 years"}},
  {"id": "R8", "section": "learning", "text": "Take your child to the library.", "says": {"AAP": ["aap-reading-tips"], "CPS": ["cps-encouraging-reading"], "NL": ["nji-kind-6-12-lezen"]}, "range": {"AAP": "no age given", "CPS": "no age given", "NL": "6 to 12 years"}, "detail": {"AAP": "Get a library card.", "CPS": "Make a library visit a regular part of your week."}},
  {"id": "R9", "section": "learning", "text": "Help your child find books that suit their reading level (agreed for 6 to 12 years).", "says": {"CPS": ["cps-encouraging-reading"], "NL": ["nji-kind-6-12-lezen"]}, "range": {"CPS": "no age given", "NL": "6 to 12 years"}, "detail": {"CPS": "Librarians and teachers can recommend books.", "NL": "And books on things that interest them."}},
  {"id": "L1", "section": "learning", "text": "Everyday life, such as cooking together or trips out, gives your child chances to learn.", "says": {"AAP": ["aap-ten-tips-school"], "RCN": ["rcn-homework", "rcn-learning-school-years"], "NL": ["nji-kind-6-12-algemeen"]}, "range": {"AAP": "no age given", "NL": "6 to 12 years"}},
  {"id": "H8", "section": "learning", "text": "Praise your child for effort and trying hard, not only for results.", "says": {"AAP": ["aap-ten-tips-school"], "RCN": ["rcn-homework"], "HPB": ["hpb-14-ways-mental-wellbeing"]}, "range": {"AAP": "no age given", "HPB": "no age given"}},
  {"id": "H9", "section": "stress", "text": "Expect your child to do their best, not to be the best.", "says": {"AAP": ["aap-ten-tips-school"], "RCN": ["rcn-homework"], "HPB": ["hpb-exam-stress"]}, "range": {"AAP": "no age given", "HPB": "no age given"}, "detail": {"RCN": "It's OK if your child doesn't get a high grade, or even fails, sometimes.", "HPB": "Unrealistic expectations of how well your child does at school can cause stress."}},
  {"id": "E1", "section": "stress", "text": "Help your child sleep well, stay active and eat well: it helps them cope when school is stressful.", "says": {"1177": ["se-1177-skolfranvaro"], "HPB": ["hpb-exam-stress"]}, "range": {"1177": "no age given", "HPB": "no age given"}, "detail": {"1177": "For a child who is missing school, it gives a basis for feeling better.", "HPB": "It helps with mood, learning and stress, for example around exams."}},
  {"id": "F4", "section": "refusal", "text": "Talk with your child about why they don't want to go, and work out solutions together.", "says": {"AAP": ["aap-school-avoidance"], "RCN": ["rcn-school-refusal"], "1177": ["se-1177-skolfranvaro"]}, "range": {"AAP": "no age given", "1177": "no age given"}},
  {"id": "F6", "section": "refusal", "text": "Show you understand your child's worries, but make it clear that you expect them to go to school.", "says": {"AAP": ["aap-school-avoidance"], "RCN": ["rcn-school-refusal"]}, "range": {"AAP": "no age given"}},
  {"id": "F5", "section": "refusal", "text": "Help your child get back to school soon: the longer they are away, the harder it gets.", "says": {"AAP": ["aap-school-avoidance"], "RCN": ["rcn-school-refusal"], "AEP": ["aep-miedos-fobias"], "1177": ["se-1177-skolfranvaro"]}, "range": {"AAP": "no age given", "AEP": "no age given", "1177": "no age given"}, "detail": {"1177": "Try to find solutions quickly."}},
  {"id": "F7", "section": "refusal", "text": "Work with your child's school as a team to get them back.", "says": {"AAP": ["aap-school-avoidance"], "RCN": ["rcn-school-refusal"], "AEP": ["aep-miedos-fobias"], "1177": ["se-1177-skolfranvaro"]}, "range": {"AAP": "no age given", "AEP": "no age given", "1177": "no age given"}},
  {"id": "F8", "section": "refusal", "text": "A gradual return can help, for example shorter days at first.", "says": {"AAP": ["aap-school-avoidance"], "RCN": ["rcn-school-refusal"], "1177": ["se-1177-skolfranvaro"]}, "range": {"AAP": "no age given", "1177": "no age given"}, "detail": {"AAP": "If your child's worries are severe.", "1177": "For example, agree together that your child takes one lesson at a time."}},
  {"id": "F9", "section": "refusal", "text": "If your child stays home, keep it low-key: no treats or extra screen time.", "says": {"AAP": ["aap-school-avoidance"], "RCN": ["rcn-school-refusal"]}, "range": {"AAP": "no age given"}},
  {"id": "F10", "section": "refusal", "text": "Praise your child for each brave step, such as getting ready for school.", "says": {"CPS": ["cps-children-and-fears"], "RCN": ["rcn-school-age-behaviour", "rcn-school-refusal"], "AEP": ["aep-miedos-fobias"]}, "range": {"CPS": "no age given", "AEP": "no age given"}},
  {"id": "F11", "section": "refusal", "text": "Stay calm: if your child sees you worried or upset, their anxiety can get worse.", "says": {"CPS": ["cps-children-and-fears"], "RCN": ["rcn-school-refusal"], "AEP": ["aep-miedos-fobias"]}, "range": {"CPS": "no age given", "AEP": "no age given"}},
  {"id": "X5", "section": "help", "text": "If your child is struggling at school, start by talking to their teacher.", "says": {"AAP": ["aap-back-to-school"], "RCN": ["rcn-talking-about-school", "rcn-homework"]}, "range": {"AAP": "no age given"}},
  {"id": "X7", "section": "help", "text": "If your child is having difficulties at school, try to find out why, so you can help (agreed for 6 to 11 years).", "says": {"AEP": ["aep-6-11-colegio"], "1177": ["se-1177-skolfranvaro"]}, "range": {"AEP": "6 to 11 years", "1177": "no age given"}, "detail": {"AEP": "Avoid punishment; help your child improve."}},
  {"id": "X6", "section": "help", "text": "The school's own support staff, such as the school nurse, counsellor or psychologist, can also help.", "says": {"AAP": ["aap-problems-at-school", "aap-school-avoidance"], "RCN": ["rcn-school-refusal"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar", "se-1177-skolfranvaro"]}, "range": {"AAP": "no age given"}, "detail": {"1177": "The school health service (elevhälsan) has a school nurse, doctor and counsellor."}},
  {"id": "X4", "section": "help", "text": "If your child needs extra help with learning, ask the school what support it can offer.", "says": {"AAP": ["aap-back-to-school"], "RCN": ["rcn-school-refusal", "rcn-homework"], "1177": ["se-1177-skolfranvaro"]}, "range": {"AAP": "no age given", "1177": "no age given"}, "detail": {"AAP": "In the US, you can ask the school for a special education evaluation.", "1177": "The school must give the support needed, such as help with homework."}},
  {"id": "X3", "section": "help", "text": "If you or the teacher are worried about your child's learning or concentration, talk to your doctor.", "says": {"AAP": ["aap-problems-at-school"], "CPS": ["cps-encouraging-reading"], "RCN": ["rcn-school-age-behaviour", "rcn-homework"]}, "range": {"AAP": "no age given", "CPS": "no age given"}, "detail": {"CPS": "For example, if your child has trouble with reading or with focusing when reading."}},
  {"id": "X1", "section": "help", "text": "If your child says they feel ill and doesn't want to go to school, see your doctor to check for illness.", "says": {"AAP": ["aap-school-avoidance"], "RCN": ["rcn-school-refusal"]}, "range": {"AAP": "no age given"}},
  {"id": "X2", "section": "help", "text": "If worries keep your child from going to school, get professional help, starting with your doctor.", "says": {"AAP": ["aap-school-avoidance"], "CPS": ["cps-children-and-fears"], "RCN": ["rcn-school-age-behaviour", "rcn-school-refusal"]}, "range": {"AAP": "no age given", "CPS": "no age given"}, "detail": {"AAP": "If school avoidance lasts more than one week.", "CPS": "If fears start to get in the way of daily life, such as going to school."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "School at this age", intro: "What bodies describe as usual between the fifth and 13th birthdays. Ages are given where bodies agree for only part of that time." },
  { id: "start", theme: "preschool", title: "Starting school" },
  { id: "mornings", theme: "preschool", title: "School mornings" },
  { id: "after", theme: "preschool", title: "Talking about the day, and after school" },
  { id: "teachers", theme: "preschool", title: "Working with teachers" },
  { id: "homework", theme: "preschool", title: "Homework" },
  { id: "learning", theme: "preschool", title: "Reading and learning at home" },
  { id: "stress", theme: "preschool", title: "Pressure and stress" },
  { id: "refusal", theme: "preschool", title: "Not wanting to go to school" },
  { id: "help", theme: "help", title: "School" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 5–12 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "school", title: "School", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [60, 156];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N1": {"RCN": [[60, 108]], "1177": [[60, 84], [72, 96]]},
  "N2": {"RCN": [[60, 108]], "1177": [[60, 84], [72, 96]]},
  "N3": {"RCN": [[60, 108], [60, 228]], "1177": [[96, 120]]},
  "N5": {"AAP": [null], "RCN": [[60, 228]], "AEP": [null], "1177": [null]},
  "N6": {"AAP": [null], "RCN": [[60, 228]], "AEP": [[72, 144]], "HPB": [null]},
  "S3": {"AAP": [null], "RCN": [[60, 108], [60, 192]]},
  "M1": {"AAP": [null], "RCN": [[60, 108], [60, 228]]},
  "M2": {"AAP": [null], "RCN": [[60, 108], [60, 228]]},
  "M3": {"AAP": [null], "RCN": [[60, 108]]},
  "M5": {"RCN": [[60, 108]], "NL": [[72, 156]], "BR": [[60, 84]], "HPB": [null]},
  "T1": {"AAP": [null], "RCN": [[60, 108], [60, 228]], "NL": [[72, 156]], "BR": [[72, 120]], "HPB": [null]},
  "T2": {"RCN": [[60, 228]], "1177": [null]},
  "A1": {"RCN": [[60, 108]], "1177": [[60, 84], [72, 96]]},
  "L2": {"RCN": [[60, 108], [108, 192]], "AEP": [[72, 144]], "1177": [[60, 84], [96, 120], [120, 156]], "BR": [[72, 120]]},
  "W1": {"AAP": [null], "RCN": [[60, 192], [60, 228]], "AEP": [[72, 144]], "BR": [[72, 120]]},
  "W2": {"AAP": [null], "RCN": [[60, 228]]},
  "W3": {"RCN": [[60, 228]], "BR": [[72, 120]]},
  "W4": {"AAP": [null], "RCN": [[60, 228]]},
  "H1": {"AAP": [null], "RCN": [[60, 228], [108, 192]]},
  "H2": {"AAP": [null], "RCN": [[60, 228]], "1177": [[96, 120], [120, 156]], "HPB": [null]},
  "H3": {"AAP": [null], "RCN": [[60, 228]]},
  "H4": {"AAP": [null], "RCN": [[60, 228]]},
  "H6": {"AAP": [null], "RCN": [[60, 228], [108, 192]], "HPB": [null]},
  "H7": {"AAP": [null], "RCN": [[60, 228]]},
  "R1": {"AAP": [null], "CPS": [null], "RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[60, 84], [72, 96], [96, 120], [120, 156]], "BR": [[72, 120]]},
  "R6": {"RCN": [[60, 228]], "NL": [[72, 156]], "1177": [[96, 120]]},
  "R3": {"AAP": [null], "NL": [[72, 156]], "1177": [[96, 120], [120, 156]]},
  "R4": {"AAP": [null], "CPS": [null], "BR": [[72, 120]]},
  "R7": {"RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[72, 96]], "BR": [[60, 84]]},
  "R8": {"AAP": [null], "CPS": [null], "NL": [[72, 156]]},
  "R9": {"CPS": [null], "NL": [[72, 156]]},
  "L1": {"AAP": [null], "RCN": [[60, 108], [60, 228]], "NL": [[72, 156]]},
  "H8": {"AAP": [null], "RCN": [[60, 228]], "HPB": [null]},
  "H9": {"AAP": [null], "RCN": [[60, 228]], "HPB": [null]},
  "E1": {"1177": [null], "HPB": [null]},
  "F4": {"AAP": [null], "RCN": [[60, 228]], "1177": [null]},
  "F6": {"AAP": [null], "RCN": [[60, 228]]},
  "F5": {"AAP": [null], "RCN": [[60, 228]], "AEP": [null], "1177": [null]},
  "F7": {"AAP": [null], "RCN": [[60, 228]], "AEP": [null], "1177": [null]},
  "F8": {"AAP": [null], "RCN": [[60, 228]], "1177": [null]},
  "F9": {"AAP": [null], "RCN": [[60, 228]]},
  "F10": {"CPS": [null], "RCN": [[60, 108], [60, 228]], "AEP": [null]},
  "F11": {"CPS": [null], "RCN": [[60, 228]], "AEP": [null]},
  "X5": {"AAP": [null], "RCN": [[60, 228]]},
  "X7": {"AEP": [[72, 144]], "1177": [null]},
  "X6": {"AAP": [null], "RCN": [[60, 228]], "1177": [[60, 84], [72, 96], [96, 120], [120, 156], null]},
  "X4": {"AAP": [null], "RCN": [[60, 228]], "1177": [null]},
  "X3": {"AAP": [null], "CPS": [null], "RCN": [[60, 108], [60, 228]]},
  "X1": {"AAP": [null], "RCN": [[60, 228]]},
  "X2": {"AAP": [null], "CPS": [null], "RCN": [[60, 108], [60, 228]]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [

];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {

};
// Points whose agreement holds for only part of 3 to 5 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"N1": {"from": 60, "to": 96, "words": "(agreed for 5 to 7 years)"}, "N2": {"from": 60, "to": 96, "words": "(agreed for 5 to 7 years)"}, "N3": {"from": 96, "to": 120, "words": "(agreed for 8 and 9-year-olds)"}, "M3": {"from": 60, "to": 108, "words": "(agreed for 5 to 8 years)"}, "A1": {"from": 60, "to": 96, "words": "(agreed for 5 to 7 years)"}, "W3": {"from": 72, "to": 120, "words": "(agreed for 6 to 9 years)"}, "R6": {"from": 72, "to": 156, "words": "(agreed for 6 to 12 years)"}, "R3": {"from": 72, "to": 156, "words": "(agreed for 6 to 12 years)"}, "R7": {"from": 60, "to": 108, "words": "(agreed for 5 to 8 years)"}, "R9": {"from": 72, "to": 156, "words": "(agreed for 6 to 12 years)"}, "X7": {"from": 72, "to": 144, "words": "(agreed for 6 to 11 years)"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aep-miedos-fobias", body: "AEP", flag: "no date shown" },
  { ref: "aep-6-11-colegio", body: "AEP", flag: "no date shown" },
  { ref: "nji-kind-6-12-lezen", body: "NL", flag: "no date shown" },
  { ref: "nji-kind-6-12-zelfstandigheid", body: "NL", flag: "no date shown" },
  { ref: "nji-kind-6-12-algemeen", body: "NL", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 13 Dec 2026; ledger: project files parenting/5-12y/saved-2026-12-13.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
