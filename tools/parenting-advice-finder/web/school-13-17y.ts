// School, studying and exams, 13–17 years (13th to 18th birthday): what public health and professional bodies advise
// parents. First pass, 19 Dec 2026, by Claude (Opus 5.5, high effort), under the owner's delegation of judgement calls
// (18 Dec 2026). Independent check to follow. Not on any page yet.
// Every tick was matched by program to the owner's copy; the exact words are in the project file
// parenting/13-18y/school-13-17y-first-pass-quotes.md. This file is generated: change
// parenting/13-18y/scripts/build_school.py and school_ev.py (project files), not this file.
// Scope: staying involved in secondary school, homework and study habits, exams and exam stress (sleep, food, activity,
// breaks, perspective), motivation and balance, school problems and falling behind (including not wanting to go),
// choices after school, part-time jobs, and when to get help. Mental health and learning difficulties are not
// restated; bullying, sleep amounts and screens are left to the friends, sleep and screens topics.
// Theme: "preschool" (themes.ts), titled "School" on the 13–17 years page by the lead; with "normal" and "help".
// Age rule for this band (brief, 19 Dec 2026): a page counts if its range covers all of 13–17, starts inside the band
// and runs to the 18th birthday or later, or lies wholly inside it; not if it starts before 13 and ends before 18. A
// page with no age counts as "no age given"; a section with its own age heading takes that heading's range. Safeguard
// for wide bands (owner's decision, 6 Dec 2026): SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Calls (detail in the quotes file): Ireland's HSE exam page is adapted from the NHS's; under the owner's rule of
// 6 Dec 2026 its sentences that are the NHS's (same words, or a run of an NHS sentence's words) don't count, and its
// reworded sentences do (E7 and E9 rest on the NHS and HSE alone: listed for the owner). UNICEF's motivation page, by
// Dr Lisa Damour for UNICEF, counts as UNICEF. AAP teen-hub pages read as 12 to 18; NJi "Jongere" pages as 16+ (C3
// holds for 16 and 17-year-olds only). AAP "Next Stop Adulthood" (2009) is flagged as older than 10 years. No
// "Bodies differ" point and no safety point; the HSE's view on rewards is in M4's note.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "RCN" | "NL" | "1177" | "HPB"
  | "UNICEF" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-exam-stress"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-supporting-through-exams"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-teen-succeed-in-school", "aap-falling-behind-in-school", "aap-summer-jobs", "aap-next-stop-adulthood", "aap-teenage-brain", "aap-5cs-older-teens", "aap-teen-trouble-falling-asleep", "aap-sleep-hours", "aap-cyberbullying"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-school-problems-teens", "rcn-stress-in-teens", "rcn-independence-teens", "rcn-managing-screen-time-teens", "rcn-homework"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-jongere-studiekeuze", "nji-jongere-stress-groepsdruk", "nji-jongere-vrienden-relaties"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["1177-elevhalsan", "se-1177-skolfranvaro", "1177-barn-och-skarmar", "se-1177-mobbning"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-bonding-with-teenager", "hpb-14-ways-mental-wellbeing"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-motivate-teen", "unicef-teens-social-media-ban", "unicef-eca-teen-tired"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-parenting-teens-quality-time"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "1177"];

export type Section = "normal" | "involved" | "homework" | "exams" | "motivation" | "problems" | "choices" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/13-18y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N1", "section": "normal", "text": "Occasional struggles at school are common in the teenage years.", "says": {"AAP": ["aap-falling-behind-in-school"], "RCN": ["rcn-school-problems-teens"]}, "detail": {"RCN": "They can be big or small. Some go away by themselves; others need help from you or other adults."}},
  {"id": "N2", "section": "normal", "text": "Feeling nervous about exams is normal, and some stress can help your teen get things done.", "says": {"NHS": ["nhs-exam-stress"], "HSE": ["hse-supporting-through-exams"], "RCN": ["rcn-stress-in-teens"]}, "range": {"NHS": "no age given", "HSE": "no age given"}, "detail": {"NHS": "The key is to put these nerves to positive use.", "RCN": "For example, stress about an upcoming test can motivate your teen to study."}},
  {"id": "N3", "section": "normal", "text": "Stress can show in your teen's body and mood, for example as headaches, poor sleep or irritability.", "says": {"NHS": ["nhs-exam-stress"], "HSE": ["hse-supporting-through-exams"], "RCN": ["rcn-stress-in-teens"]}, "range": {"NHS": "no age given", "HSE": "no age given"}, "detail": {"HSE": "Also worrying a lot and seeming low or negative."}},
  {"id": "N4", "section": "normal", "text": "Problems at school can have many causes, such as bullying, stress, learning difficulties, illness or worries at home.", "says": {"AAP": ["aap-falling-behind-in-school"], "RCN": ["rcn-school-problems-teens"], "1177": ["se-1177-skolfranvaro"]}, "range": {"1177": "no age given"}, "detail": {"1177": "About reasons for missing school, such as not getting the help they need with schoolwork, too much pressure, or problems at home."}},
  {"id": "N5", "section": "normal", "text": "Not wanting to go to school, or skipping it, can be a sign that something is wrong.", "says": {"AAP": ["aap-cyberbullying"], "RCN": ["rcn-school-problems-teens"], "1177": ["se-1177-skolfranvaro", "se-1177-mobbning"]}, "range": {"AAP": "no age given", "1177": "no age given"}, "detail": {"AAP": "Teens who are bullied may avoid going to school.", "1177": "Children miss school for many reasons; bullying is one."}},
  {"id": "I1", "section": "involved", "text": "Stay in touch with your teen's school, even when things are going well.", "says": {"AAP": ["aap-teen-succeed-in-school"], "RCN": ["rcn-school-problems-teens", "rcn-homework"]}, "detail": {"AAP": "Parents may think their involvement isn't needed after primary school, but staying connected is still important."}},
  {"id": "I2", "section": "involved", "text": "Go to school events and parent-teacher meetings when you can.", "says": {"AAP": ["aap-teen-succeed-in-school"], "RCN": ["rcn-school-problems-teens"], "KH": ["kidshealth-parenting-teens-quality-time"]}},
  {"id": "I3", "section": "involved", "text": "Talk with your teen about school and their day, and show you're interested.", "says": {"AAP": ["aap-teen-succeed-in-school"], "RCN": ["rcn-school-problems-teens"], "HPB": ["hpb-bonding-with-teenager", "hpb-14-ways-mental-wellbeing"], "KH": ["kidshealth-parenting-teens-quality-time"]}, "range": {"HPB": "no age given"}, "detail": {"HPB": "Ask about their friends, activities and life at school, not only about their studies."}},
  {"id": "I4", "section": "involved", "text": "Show your teen that you value learning.", "says": {"AAP": ["aap-teen-succeed-in-school"], "RCN": ["rcn-school-problems-teens", "rcn-homework"]}, "detail": {"AAP": "For example, share something you have learned yourself.", "RCN": "For example, talk about school in a positive way and take an interest in their homework."}},
  {"id": "I5", "section": "involved", "text": "Encourage your teen to ask teachers or other school staff for help themselves.", "says": {"NHS": ["nhs-exam-stress"], "AAP": ["aap-teen-succeed-in-school"], "RCN": ["rcn-stress-in-teens"]}, "range": {"NHS": "no age given"}, "detail": {"AAP": "Teens can't become independent if parents manage all their challenges for them.", "RCN": "For example, seeing the school counsellor if stress is too much."}},
  {"id": "I6", "section": "involved", "text": "When you contact the school, keep your teen informed and involved.", "says": {"NHS": ["nhs-exam-stress"], "AAP": ["aap-teen-succeed-in-school"], "1177": ["se-1177-skolfranvaro"]}, "range": {"NHS": "no age given", "1177": "no age given"}, "detail": {"AAP": "For example, copy them into emails or include them in meetings.", "1177": "The older your teen, the more important it is that they know and take part."}},
  {"id": "H1", "section": "homework", "text": "Give your teen a comfortable, quiet place to study.", "says": {"NHS": ["nhs-exam-stress"], "HSE": ["hse-supporting-through-exams"], "AAP": ["aap-teen-succeed-in-school"], "RCN": ["rcn-homework"]}, "range": {"NHS": "no age given", "HSE": "no age given"}},
  {"id": "H2", "section": "homework", "text": "Keep the TV off during homework time.", "says": {"AAP": ["aap-teen-succeed-in-school"], "RCN": ["rcn-homework"]}},
  {"id": "H3", "section": "homework", "text": "Talk with your teen about keeping phones, games and social media from distracting them while they study.", "says": {"AAP": ["aap-teen-succeed-in-school", "aap-5cs-older-teens"], "RCN": ["rcn-managing-screen-time-teens", "rcn-homework"], "UNICEF": ["unicef-teens-social-media-ban"]}, "range": {"UNICEF": "no age given"}, "detail": {"AAP": "For example, \"do not disturb\" or focus mode on their phone.", "RCN": "For example, no screens for fun until homework is finished.", "UNICEF": "For example, silencing notifications when studying."}},
  {"id": "H4", "section": "homework", "text": "Help your teen have a regular routine for homework.", "says": {"RCN": ["rcn-homework"], "1177": ["1177-barn-och-skarmar"]}},
  {"id": "H5", "section": "homework", "text": "Help your teen plan their study, for example with a revision timetable or a planner.", "says": {"NHS": ["nhs-exam-stress"], "HSE": ["hse-supporting-through-exams"], "AAP": ["aap-teen-succeed-in-school"], "RCN": ["rcn-stress-in-teens", "rcn-homework"]}, "range": {"NHS": "no age given", "HSE": "no age given"}, "detail": {"NHS": "Past papers can help with practice.", "HSE": "Or ask the school for a revision schedule."}},
  {"id": "H6", "section": "homework", "text": "Help your teen break big tasks into smaller parts.", "says": {"AAP": ["aap-teen-succeed-in-school"], "RCN": ["rcn-stress-in-teens", "rcn-homework"]}},
  {"id": "H7", "section": "homework", "text": "Short breaks help your teen keep going with study.", "says": {"RCN": ["rcn-homework"], "UNICEF": ["unicef-motivate-teen"]}, "range": {"UNICEF": "no age given"}, "detail": {"RCN": "Encourage them to move around and stretch.", "UNICEF": "For example, 5-minute breaks between 25-minute periods of work."}},
  {"id": "H8", "section": "homework", "text": "Be there to help if your teen gets stuck, but let them do the homework themselves.", "says": {"AAP": ["aap-teen-succeed-in-school"], "RCN": ["rcn-homework"]}, "detail": {"RCN": "If you do it for them, they won't develop important skills."}},
  {"id": "H9", "section": "homework", "text": "Check in on your teen's homework from time to time, and show an interest.", "says": {"AAP": ["aap-teen-succeed-in-school"], "RCN": ["rcn-school-problems-teens", "rcn-homework"]}},
  {"id": "H10", "section": "homework", "text": "If homework regularly takes more time than your teen has, talk to the school.", "says": {"AAP": ["aap-teen-succeed-in-school"], "RCN": ["rcn-homework"]}, "detail": {"AAP": "For example, ask about a study period in the school day.", "RCN": "Check the school's guidelines on homework for their year."}},
  {"id": "E1", "section": "exams", "text": "Help your teen get enough sleep, including around exams: it helps them think, concentrate and learn.", "says": {"NHS": ["nhs-exam-stress"], "HSE": ["hse-supporting-through-exams"], "AAP": ["aap-teen-succeed-in-school"], "RCN": ["rcn-stress-in-teens"]}, "range": {"NHS": "no age given", "HSE": "no age given"}, "detail": {"NHS": "Cramming all night before an exam is usually a bad idea."}},
  {"id": "E2", "section": "exams", "text": "Encourage your teen to eat well: it helps them feel well and concentrate, including at exam time.", "says": {"NHS": ["nhs-exam-stress"], "HSE": ["hse-supporting-through-exams"], "RCN": ["rcn-stress-in-teens"]}, "range": {"NHS": "no age given", "HSE": "no age given"}},
  {"id": "E3", "section": "exams", "text": "Encourage your teen to stay active during exams: it can help with energy, mood and stress.", "says": {"NHS": ["nhs-exam-stress"], "HSE": ["hse-supporting-through-exams"], "RCN": ["rcn-stress-in-teens"]}, "range": {"NHS": "no age given", "HSE": "no age given"}},
  {"id": "E4", "section": "exams", "text": "If your teen is stressed, listen and let them know you're there to support them.", "says": {"NHS": ["nhs-exam-stress"], "HSE": ["hse-supporting-through-exams"], "RCN": ["rcn-stress-in-teens"], "UNICEF": ["unicef-eca-teen-tired"]}, "range": {"NHS": "no age given", "HSE": "no age given", "UNICEF": "no age given"}, "detail": {"NHS": "And avoid criticism.", "HSE": "And avoid criticism."}},
  {"id": "E5", "section": "exams", "text": "Encourage your teen without adding to the pressure on them.", "says": {"NHS": ["nhs-exam-stress"], "HSE": ["hse-supporting-through-exams"], "UNICEF": ["unicef-motivate-teen"]}, "range": {"NHS": "no age given", "HSE": "no age given", "UNICEF": "no age given"}, "detail": {"NHS": "Many children feel that most pressure at exam time comes from their family.", "HSE": "Many children feel that the greatest pressure at exam time comes from their family."}},
  {"id": "E6", "section": "exams", "text": "Help your teen keep exams in perspective: a test that goes badly is not the end of the world.", "says": {"NHS": ["nhs-exam-stress"], "HSE": ["hse-supporting-through-exams"], "RCN": ["rcn-homework"], "NL": ["nji-jongere-stress-groepsdruk"]}, "range": {"NHS": "no age given", "HSE": "no age given", "NL": "16 and over"}, "detail": {"NHS": "If things don't go well, they may be able to take the exam again.", "NL": "If your teen is afraid of exams, talk about how bad it really is not to know everything."}},
  {"id": "E7", "section": "exams", "text": "Remind your teen of what they know and the work they've already done, to help them feel confident.", "says": {"NHS": ["nhs-exam-stress"], "HSE": ["hse-supporting-through-exams"]}, "range": {"NHS": "no age given", "HSE": "no age given"}},
  {"id": "E8", "section": "exams", "text": "Stay calm yourself when your teen is stressed, for example at exam time.", "says": {"NHS": ["nhs-exam-stress"], "HSE": ["hse-supporting-through-exams"], "NL": ["nji-jongere-stress-groepsdruk"]}, "range": {"NHS": "no age given", "HSE": "no age given", "NL": "16 and over"}},
  {"id": "E9", "section": "exams", "text": "Be flexible at exam time, for example about untidy bedrooms and household jobs.", "says": {"NHS": ["nhs-exam-stress"], "HSE": ["hse-supporting-through-exams"]}, "range": {"NHS": "no age given", "HSE": "no age given"}},
  {"id": "E10", "section": "exams", "text": "If results are disappointing, praise your teen's effort and help them think about what they could do differently next time.", "says": {"HSE": ["hse-supporting-through-exams"], "RCN": ["rcn-homework"]}, "range": {"HSE": "no age given"}},
  {"id": "M1", "section": "motivation", "text": "Praise your teen's effort and hard work, not just their results.", "says": {"HSE": ["hse-supporting-through-exams"], "AAP": ["aap-teen-succeed-in-school"], "RCN": ["rcn-school-problems-teens", "rcn-homework"], "HPB": ["hpb-14-ways-mental-wellbeing"], "UNICEF": ["unicef-motivate-teen"]}, "range": {"HSE": "no age given", "HPB": "no age given", "UNICEF": "no age given"}, "detail": {"UNICEF": "Praise should be sincere, and celebrate effort, not talent."}},
  {"id": "M3", "section": "motivation", "text": "Give your teen some say in how, when and where they do their work.", "says": {"AAP": ["aap-teen-succeed-in-school"], "RCN": ["rcn-homework"], "UNICEF": ["unicef-motivate-teen"]}, "range": {"UNICEF": "no age given"}, "detail": {"AAP": "Some teens study better at school or the library, some alone, some with others nearby.", "RCN": "For example, whether to do easier or harder tasks first.", "UNICEF": "Teens are more likely to feel motivated when they have options."}},
  {"id": "M4", "section": "motivation", "text": "Small rewards can help your teen get going with study, such as something they enjoy once the work is done.", "says": {"NHS": ["nhs-exam-stress"], "AAP": ["aap-teen-succeed-in-school"], "RCN": ["rcn-homework"], "UNICEF": ["unicef-motivate-teen"]}, "range": {"NHS": "no age given", "UNICEF": "no age given"}, "note": "Ireland's HSE says not to use rewards as bribes, and to encourage your teen to work for their own satisfaction."},
  {"id": "M5", "section": "motivation", "text": "Encourage your teen to think about their goals for the future: it can help them keep going.", "says": {"NHS": ["nhs-exam-stress"], "AAP": ["aap-teenage-brain"]}, "range": {"NHS": "no age given"}, "detail": {"NHS": "And how their revision and exams relate to those goals.", "AAP": "A plan for after school will likely change; that's fine."}},
  {"id": "M6", "section": "motivation", "text": "Encourage your teen to take part in activities they enjoy outside lessons, such as sport, hobbies or volunteering.", "says": {"RCN": ["rcn-school-problems-teens"], "NL": ["nji-jongere-vrienden-relaties"], "HPB": ["hpb-bonding-with-teenager"]}, "range": {"NL": "16 and over", "HPB": "no age given"}, "detail": {"RCN": "They can bring joy, keep your teen motivated and help them do well at school.", "NL": "Trying new things helps them find out what they like and are good at.", "HPB": "Activities can build self-esteem."}},
  {"id": "M7", "section": "motivation", "text": "Help your teen keep a balance between schoolwork, other commitments, and time to rest and have fun.", "says": {"AAP": ["aap-teen-succeed-in-school", "aap-summer-jobs", "aap-sleep-hours", "aap-teen-trouble-falling-asleep"], "RCN": ["rcn-stress-in-teens"], "1177": ["1177-barn-och-skarmar"]}, "detail": {"AAP": "If there isn't time for homework, suggest cutting back on activities or hours at a job. Working more than 20 hours a week is linked with lower grades."}},
  {"id": "P1", "section": "problems", "text": "If you think something isn't right at school, act early: it helps your teen get back on track.", "says": {"AAP": ["aap-teen-succeed-in-school", "aap-falling-behind-in-school"], "RCN": ["rcn-school-problems-teens", "rcn-homework"], "1177": ["se-1177-skolfranvaro"]}, "range": {"1177": "no age given"}},
  {"id": "P2", "section": "problems", "text": "If something is wrong at school, talk with your teen calmly and listen to their side.", "says": {"RCN": ["rcn-school-problems-teens"], "1177": ["se-1177-skolfranvaro"]}, "range": {"1177": "no age given"}, "detail": {"1177": "They may not be ready to talk straight away."}},
  {"id": "P3", "section": "problems", "text": "Try to find out why your teen is struggling, so they can get the right help.", "says": {"AAP": ["aap-falling-behind-in-school"], "RCN": ["rcn-school-problems-teens"], "1177": ["se-1177-skolfranvaro", "1177-elevhalsan"]}, "range": {"1177": "no age given"}},
  {"id": "P4", "section": "problems", "text": "Work with your teen's school as a team.", "says": {"AAP": ["aap-falling-behind-in-school"], "RCN": ["rcn-school-problems-teens"], "1177": ["se-1177-skolfranvaro"]}, "range": {"1177": "no age given"}},
  {"id": "P5", "section": "problems", "text": "Ask the school what extra support it can offer your teen.", "says": {"AAP": ["aap-falling-behind-in-school"], "RCN": ["rcn-school-problems-teens", "rcn-homework"], "1177": ["se-1177-skolfranvaro", "1177-elevhalsan"]}, "range": {"1177": "no age given"}, "detail": {"AAP": "In the US, an IEP or 504 plan.", "RCN": "For example, counselling, study skills support, homework clubs or an individual learning plan.", "1177": "Your teen doesn't need a diagnosis to have the right to support."}},
  {"id": "P6", "section": "problems", "text": "Involve your teen in working out solutions and decisions.", "says": {"AAP": ["aap-falling-behind-in-school"], "RCN": ["rcn-school-problems-teens"], "1177": ["se-1177-skolfranvaro", "1177-elevhalsan"]}, "range": {"1177": "no age given"}, "detail": {"AAP": "It can help rebuild self-esteem lost from falling behind."}},
  {"id": "C1", "section": "choices", "text": "Help your teen think through choices about school, further study or work.", "says": {"AAP": ["aap-next-stop-adulthood"], "RCN": ["rcn-independence-teens"], "NL": ["nji-jongere-studiekeuze"]}, "range": {"NL": "16 and over"}, "detail": {"RCN": "Making big decisions with your teen, rather than for them, makes it more likely they'll stick with them.", "NL": "Talk about what they enjoy and what they're good at."}},
  {"id": "C3", "section": "choices", "text": "Plans for after school can change, and that's OK (agreed for 16 and 17-year-olds).", "says": {"AAP": ["aap-teenage-brain"], "NL": ["nji-jongere-studiekeuze"]}, "range": {"NL": "16 and over"}, "detail": {"NL": "If your teen feels pressure to choose, explain that they can always change course later."}},
  {"id": "C4", "section": "choices", "text": "A part-time or holiday job can be good for your teen, for example for confidence and experience.", "says": {"AAP": ["aap-summer-jobs"], "RCN": ["rcn-school-problems-teens", "rcn-independence-teens"], "NL": ["nji-jongere-vrienden-relaties"]}, "range": {"NL": "16 and over"}, "detail": {"AAP": "Keep the hours in check so the job doesn't get in the way of school."}},
  {"id": "X1", "section": "help", "text": "If your teen is struggling at school or not coping, talk to their teachers.", "says": {"NHS": ["nhs-exam-stress"], "HSE": ["hse-supporting-through-exams"], "AAP": ["aap-teen-succeed-in-school"], "RCN": ["rcn-school-problems-teens", "rcn-homework"], "1177": ["se-1177-skolfranvaro"]}, "range": {"NHS": "no age given", "HSE": "no age given", "1177": "no age given"}, "detail": {"RCN": "At secondary school, start with the home-room teacher or year coordinator."}},
  {"id": "X2", "section": "help", "text": "The school's support staff, such as the counsellor or school nurse, can help too.", "says": {"RCN": ["rcn-school-problems-teens", "rcn-stress-in-teens"], "1177": ["se-1177-skolfranvaro", "1177-elevhalsan"]}, "range": {"1177": "no age given"}, "detail": {"1177": "The school health service (elevhälsan); if unsure, start with the school nurse or your teen's mentor."}},
  {"id": "X3", "section": "help", "text": "If your teen keeps struggling with schoolwork, talk to a doctor: there may be a health or learning reason.", "says": {"AAP": ["aap-falling-behind-in-school"], "RCN": ["rcn-school-problems-teens", "rcn-homework"], "1177": ["1177-elevhalsan"]}, "range": {"1177": "no age given"}, "detail": {"1177": "The school doctor, for example for problems with concentration, language or learning."}},
  {"id": "X4", "section": "help", "text": "If stress or low mood is severe, lasting or getting in the way of everyday life, get help: a GP is a good place to start.", "says": {"NHS": ["nhs-exam-stress"], "AAP": ["aap-teenage-brain"], "RCN": ["rcn-stress-in-teens"]}, "range": {"NHS": "no age given"}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "School at this age", intro: "What bodies describe as usual between the 13th and 18th birthdays. Ages are given where bodies agree for only part of that time." },
  { id: "involved", theme: "preschool", title: "Staying involved in secondary school" },
  { id: "homework", theme: "preschool", title: "Homework and study habits" },
  { id: "exams", theme: "preschool", title: "Exams and exam stress" },
  { id: "motivation", theme: "preschool", title: "Motivation, encouragement and balance" },
  { id: "problems", theme: "preschool", title: "School problems and falling behind" },
  { id: "choices", theme: "preschool", title: "Choices after school, and part-time jobs" },
  { id: "help", theme: "help", title: "School" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 13–17 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "school", title: "School, studying and exams", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [156, 216];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N1": {"AAP": [[144, 216]], "RCN": [[108, 228]]},
  "N2": {"NHS": [null], "HSE": [null], "RCN": [[108, 228]]},
  "N3": {"NHS": [null], "HSE": [null], "RCN": [[108, 228]]},
  "N4": {"AAP": [[144, 216]], "RCN": [[108, 228]], "1177": [null]},
  "N5": {"AAP": [null], "RCN": [[108, 228]], "1177": [null]},
  "I1": {"AAP": [[144, 216]], "RCN": [[60, 228], [108, 228]]},
  "I2": {"AAP": [[144, 216]], "RCN": [[108, 228]], "KH": [[156, 228]]},
  "I3": {"AAP": [[144, 216]], "RCN": [[108, 228]], "HPB": [null], "KH": [[156, 228]]},
  "I4": {"AAP": [[144, 216]], "RCN": [[60, 228], [108, 228]]},
  "I5": {"NHS": [null], "AAP": [[144, 216]], "RCN": [[108, 228]]},
  "I6": {"NHS": [null], "AAP": [[144, 216]], "1177": [null]},
  "H1": {"NHS": [null], "HSE": [null], "AAP": [[144, 216]], "RCN": [[60, 228]]},
  "H2": {"AAP": [[144, 216]], "RCN": [[60, 228]]},
  "H3": {"AAP": [[144, 216], [180, 216]], "RCN": [[60, 228], [144, 228]], "UNICEF": [null]},
  "H4": {"RCN": [[60, 228]], "1177": [[156, 228]]},
  "H5": {"NHS": [null], "HSE": [null], "AAP": [[144, 216]], "RCN": [[60, 228], [108, 228]]},
  "H6": {"AAP": [[144, 216]], "RCN": [[60, 228], [108, 228]]},
  "H7": {"RCN": [[60, 228]], "UNICEF": [null]},
  "H8": {"AAP": [[144, 216]], "RCN": [[60, 228]]},
  "H9": {"AAP": [[144, 216]], "RCN": [[60, 228], [108, 228]]},
  "H10": {"AAP": [[144, 216]], "RCN": [[60, 228]]},
  "E1": {"NHS": [null], "HSE": [null], "AAP": [[144, 216]], "RCN": [[108, 228]]},
  "E2": {"NHS": [null], "HSE": [null], "RCN": [[108, 228]]},
  "E3": {"NHS": [null], "HSE": [null], "RCN": [[108, 228]]},
  "E4": {"NHS": [null], "HSE": [null], "RCN": [[108, 228]], "UNICEF": [null]},
  "E5": {"NHS": [null], "HSE": [null], "UNICEF": [null]},
  "E6": {"NHS": [null], "HSE": [null], "RCN": [[60, 228]], "NL": [[192, 264]]},
  "E7": {"NHS": [null], "HSE": [null]},
  "E8": {"NHS": [null], "HSE": [null], "NL": [[192, 264]]},
  "E9": {"NHS": [null], "HSE": [null]},
  "E10": {"HSE": [null], "RCN": [[60, 228]]},
  "M1": {"HSE": [null], "AAP": [[144, 216]], "RCN": [[60, 228], [108, 228]], "HPB": [null], "UNICEF": [null]},
  "M3": {"AAP": [[144, 216]], "RCN": [[60, 228]], "UNICEF": [null]},
  "M4": {"NHS": [null], "AAP": [[144, 216]], "RCN": [[60, 228]], "UNICEF": [null]},
  "M5": {"NHS": [null], "AAP": [[144, 216]]},
  "M6": {"RCN": [[108, 228]], "NL": [[192, 264]], "HPB": [null]},
  "M7": {"AAP": [[144, 216], null], "RCN": [[108, 228]], "1177": [[156, 228]]},
  "P1": {"AAP": [[144, 216]], "RCN": [[60, 228], [108, 228]], "1177": [null]},
  "P2": {"RCN": [[108, 228]], "1177": [null]},
  "P3": {"AAP": [[144, 216]], "RCN": [[108, 228]], "1177": [null]},
  "P4": {"AAP": [[144, 216]], "RCN": [[108, 228]], "1177": [null]},
  "P5": {"AAP": [[144, 216]], "RCN": [[60, 228], [108, 228]], "1177": [null]},
  "P6": {"AAP": [[144, 216]], "RCN": [[108, 228]], "1177": [null]},
  "C1": {"AAP": [[144, 216]], "RCN": [[108, 228]], "NL": [[192, 264]]},
  "C3": {"AAP": [[144, 216]], "NL": [[192, 264]]},
  "C4": {"AAP": [[144, 216]], "RCN": [[108, 228]], "NL": [[192, 264]]},
  "X1": {"NHS": [null], "HSE": [null], "AAP": [[144, 216]], "RCN": [[60, 228], [108, 228]], "1177": [null]},
  "X2": {"RCN": [[108, 228]], "1177": [null]},
  "X3": {"AAP": [[144, 216]], "RCN": [[60, 228], [108, 228]], "1177": [null]},
  "X4": {"NHS": [null], "AAP": [[144, 216]], "RCN": [[108, 228]]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [

];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {

};
// Points whose agreement holds for only part of 3 to 5 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"C3": {"from": 192, "to": 216, "words": "(agreed for 16 and 17-year-olds)"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aap-next-stop-adulthood", body: "AAP", flag: "last Updated 11/17/2009: older than 10 years" },
  { ref: "unicef-motivate-teen", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-teens-social-media-ban", body: "UNICEF", flag: "no date shown" },
  { ref: "nji-jongere-studiekeuze", body: "NL", flag: "no date shown" },
  { ref: "nji-jongere-stress-groepsdruk", body: "NL", flag: "no date shown" },
  { ref: "nji-jongere-vrienden-relaties", body: "NL", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 19 Dec 2026; ledgers: project files parenting/13-18y/saved-A.tsv to saved-D.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [
  { id: "aap-teen-succeed-in-school", file: "aap_teen-succeed-in-school.html" },
  { id: "aap-falling-behind-in-school", file: "aap_falling-behind-in-school.html" },
  { id: "aap-summer-jobs", file: "aap_summer-jobs.html" },
  { id: "aap-next-stop-adulthood", file: "aap_next-stop-adulthood.html" },
  { id: "aap-teenage-brain", file: "aap_teenage-brain.html" },
  { id: "aap-5cs-older-teens", file: "aap_5cs-older-teens.html" },
  { id: "aap-teen-trouble-falling-asleep", file: "aap_teen-trouble-falling-asleep.html" },
  { id: "rcn-school-problems-teens", file: "rcn_school-problems-teens.html" },
  { id: "rcn-stress-in-teens", file: "rcn_stress-in-teens.html" },
  { id: "rcn-independence-teens", file: "rcn_independence-teens.html" },
  { id: "rcn-managing-screen-time-teens", file: "rcn_managing-screen-time-teens.html" },
  { id: "nhs-exam-stress", file: "nhs_exam-stress.html" },
  { id: "hse-supporting-through-exams", file: "hse_supporting-through-exams.html" },
  { id: "unicef-motivate-teen", file: "unicef_motivate-teen.html" },
  { id: "unicef-teens-social-media-ban", file: "unicef_teens-social-media-ban.html" },
  { id: "unicef-eca-teen-tired", file: "unicef_eca-teen-tired.html" },
  { id: "1177-elevhalsan", file: "1177_elevhalsan.html" },
  { id: "nji-jongere-studiekeuze", file: "nji_jongere-studiekeuze.html" },
  { id: "nji-jongere-stress-groepsdruk", file: "nji_jongere-stress-groepsdruk.html" },
  { id: "nji-jongere-vrienden-relaties", file: "nji_jongere-vrienden-relaties.html" },
  { id: "hpb-bonding-with-teenager", file: "hpb_bonding-with-teenager.html" },
  { id: "kidshealth-parenting-teens-quality-time", file: "kidshealth_parenting-teens-quality-time.html" },
];
