// Keeping your teenager safe, 13–17 years (13th to 18th birthday): what public health and professional bodies advise
// parents about going out alone, knowing where teenagers are and how they get home, parties, risk-taking, bikes,
// e-scooters and helmets, learning to drive and being a passenger, and what to do if things go wrong.
// First pass, 19 Dec 2026, by Claude (Opus 5.5, high effort), under the owner's delegation of judgement calls (18 Dec
// 2026). Independent check to follow. For the 13–17 years page.
// Every tick was matched by program to the owner's copy; the exact words are in the project file parenting/13-18y/safety-13-17y-first-pass-quotes.md. This file is generated:
// change parenting/13-18y/scripts/build_safety.py and safety_ev.py (project files), not this file.
// Bodies: the American Academy of Pediatrics, the Canadian Paediatric Society, Raising Children Network, Ireland's HSE,
// KidsHealth NZ (its own sentences only; its Parenting Teens pages are reproduced from Northland DHB's Whanau pack),
// UNICEF, the Netherlands Youth Institute, the Danish Health Authority and the Spanish Paediatric Association.
// Online safety is under Screens. Alcohol, smoking, vaping and drugs are outside this page's scope (owner, 19 Dec 2026):
// a signpost (kind "substances", after the help section) links to bodies' own pages; nothing is restated.
// Age rule for this band (brief, 19 Dec 2026): a page counts if its range covers all of 13–17, starts inside the band
// and runs to the 18th birthday or later, or lies wholly inside it; not if it starts before 13 and ends before 18. A
// page with no age counts as "no age given"; a line that states its own age counts for that age. Safeguard for wide
// bands (owner's decision, 6 Dec 2026): SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Calls (detail in the quotes file): the AAP's curfew page sits under Sleep, not the teen pages, and counts as no age
// given; the AAP's curfew and drugs pages (one named paediatrician each) and UNICEF's risky behaviour page (a Q&A with
// one psychologist) count as their bodies'; the AEP's two pages pass on the advice of Spain's Ministry of Health and
// traffic authority and count as the AEP's; pages filed for the alcohol and drugs topic are cited only for safety
// claims of their own (getting home, never riding with a driver who has been drinking, calling for help). The CPS's
// e-scooter and off-road lines on "under 16" hold for 13 to 15 and say so. Part-time jobs and work safety: no copy
// gives advice on safety at work, so there is no section (see "Considered and not shown"). Most points are
// safety-related, so one body is enough to show them: O1, O11, O12, D8, D9 and D16 rest on one body. No "Bodies differ"
// point.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "NL" | "SST"
  | "AEP" | "1177" | "HPB" | "UNICEF" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-young-people-vaping"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-preventing-alcohol-drug-use", "hse-talking-about-alcohol-drugs", "hse-if-child-uses-alcohol-drugs", "hse-vaping-young-people"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-teen-parties", "aap-teen-curfews", "aap-teen-driving", "aap-talk-teen-drugs-alcohol", "aap-underage-drinking-talk", "aap-checkup-13-years", "aap-next-stop-adulthood", "aap-stages-of-adolescence", "aap-disciplining-older-children", "aap-e-cigarettes-vaping"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-bike-helmets", "cps-e-scooters-bikes", "cps-off-road-vehicles", "cps-cannabis", "cps-vaping", "cps-smoking-child-or-teen", "cps-inhalant-abuse"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-going-out-independently-teens", "rcn-teenage-party", "rcn-risky-behaviour", "rcn-learning-to-drive", "rcn-privacy-trust-teen-years", "rcn-alcohol-underage-drinking", "rcn-teen-drug-use", "rcn-vaping-teens"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-jongere-risicogedrag", "nji-opvoeding-middelenmisbruik", "nji-middelengebruik-vragen-ouders"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-10-gode-raad-alkohol", "sst-tf-relation-overvaagning", "sst-unge-og-alkohol", "sst-tf-aftaler-om-alkohol", "sst-tf-indflydelse-alkoholvaner", "sst-tf-aftaler-stoffer", "sst-tf-hjernen-alkohol", "sst-nikotin-til-foraeldre"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-prevencion-accidentes-trafico", "aep-bicicleta-uso-seguro", "aep-prevenir-alcohol-adolescentes", "aep-se-droga-mi-hijo", "aep-es-vapeo-seguro"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["1177-vitt-snus-och-vejp"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-smoking-alcohol-drugs-teens", "hpb-teen-vaping-smoking", "hpb-teen-drug-abuse"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-teens-risky-behaviour"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-parenting-teens-know-what-up-to", "kidshealth-parenting-teens-parties", "kidshealth-parenting-teens-role-model", "kidshealth-parenting-teens-quality-time", "kidshealth-teens-talk-about-drugs", "kidshealth-teens-alcohol-young-people", "kidshealth-teens-alcohol-guidelines", "kidshealth-teens-alcohol-facts", "kidshealth-vaping-young-people", "kidshealth-parenting-teens-when-things-go-wrong"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "SST", "AEP"];

export type Section = "out" | "parties" | "risk" | "wheels" | "driving" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/13-18y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "O1", "section": "out", "text": "Build up your teen's independence in going out step by step, at a pace you are both comfortable with.", "says": {"AAP": ["aap-teen-curfews", "aap-stages-of-adolescence"], "RCN": ["rcn-going-out-independently-teens"]}, "safety": true, "detail": {"RCN": "For example, first drive them to the cinema and pick them up, then let them travel there with friends, then both ways, then let them stay out longer. Talk through whether they're ready: whether they'll be with someone you trust, have practised the trip, know what to do if lost, and have a phone."}},
  {"id": "O2", "section": "out", "text": "Know where your teen is going, who they'll be with and when they'll be home.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-teen-parties", "aap-teen-curfews"], "RCN": ["rcn-going-out-independently-teens", "rcn-risky-behaviour", "rcn-privacy-trust-teen-years"], "KH": ["kidshealth-parenting-teens-know-what-up-to"]}, "safety": true, "range": {"HSE": "no age given"}, "detail": {"HSE": "Find out who they are with, and check where they are going and when they will be home.", "AAP": "Before a party, know where your teen is going and how long they will be there.", "RCN": "Things you need to know include where your child will be on Saturday night, how they're getting there and back, and whether there'll be alcohol or adult supervision.", "KH": "Ask where they are going, who they will be with, what they will be doing and when they will be home."}},
  {"id": "O3", "section": "out", "text": "Agree a time for your teen to be home.", "says": {"AAP": ["aap-teen-curfews", "aap-stages-of-adolescence"], "RCN": ["rcn-going-out-independently-teens", "rcn-privacy-trust-teen-years"], "SST": ["sst-10-gode-raad-alkohol"], "AEP": ["aep-prevenir-alcohol-adolescentes"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "range": {"SST": "no age given", "AEP": "no age given"}, "detail": {"AAP": "A curfew is about your teen's safety, so present it that way. It works best when it fits your teen's age, maturity and situation; many families set earlier times on school nights.", "RCN": "For example, home before dark, or a set time on Saturday nights.", "SST": "Teenagers are likely to drink less when there is an agreed time to be home.", "KH": "You can't control when a party ends, but you can agree when your teen will be home, and what happens if they aren't."}},
  {"id": "O4", "section": "out", "text": "Involve your teen in making the rules for going out: they're more likely to stick to them.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-teen-curfews", "aap-disciplining-older-children"], "RCN": ["rcn-going-out-independently-teens", "rcn-risky-behaviour"], "NL": ["nji-jongere-risicogedrag"], "KH": ["kidshealth-parenting-teens-parties"]}, "range": {"HSE": "no age given", "AAP": "no age given", "NL": "Jongere (16+)"}, "detail": {"AAP": "Start by asking your teen what they think a reasonable curfew would be.", "RCN": "Rules your teen helps to make are more likely to seem fair to them. Be clear about what isn't negotiable.", "KH": "Negotiate the rules with your teen beforehand."}},
  {"id": "O5", "section": "out", "text": "Ask your teen to let you know if their plans change.", "says": {"AAP": ["aap-teen-parties", "aap-teen-curfews"], "RCN": ["rcn-going-out-independently-teens", "rcn-risky-behaviour"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "detail": {"AAP": "For example if a party moves, or they'll be late.", "KH": "If the party moves, make it a rule that they let you know."}},
  {"id": "O6", "section": "out", "text": "Let your teen know where you'll be, too.", "says": {"AAP": ["aap-teen-parties"], "KH": ["kidshealth-parenting-teens-know-what-up-to"]}, "safety": true, "detail": {"KH": "So they can reach you urgently. It also shows you expect the same from them."}},
  {"id": "O7", "section": "out", "text": "Make sure your teen can contact you while they're out, with a charged phone.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "RCN": ["rcn-going-out-independently-teens"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "range": {"HSE": "no age given"}, "detail": {"HSE": "Your teen should charge their phone before going out and keep it on.", "RCN": "Save your numbers and other emergency contacts in their phone.", "KH": "A mobile phone with credit for emergencies."}},
  {"id": "O8", "section": "out", "text": "Agree how your teen will get home safely.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-teen-parties", "aap-teen-curfews"], "RCN": ["rcn-going-out-independently-teens", "rcn-privacy-trust-teen-years"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "range": {"HSE": "no age given"}, "detail": {"RCN": "Make sure they have enough money for a taxi home in an emergency."}},
  {"id": "O9", "section": "out", "text": "Offer to take your teen to and from places.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "SST": ["sst-10-gode-raad-alkohol", "sst-tf-relation-overvaagning"], "KH": ["kidshealth-parenting-teens-quality-time"]}, "safety": true, "range": {"HSE": "no age given", "SST": "no age given"}, "detail": {"HSE": "Bring them to and from places if you need to, for example to check they are where they said.", "SST": "Offer to drive them home after a night out: it can also tell you about their friends' drinking.", "KH": "For example, offer to drive a group of teens to the movies or to town."}},
  {"id": "O10", "section": "out", "text": "Encourage your teen to stay with friends and look out for each other.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "RCN": ["rcn-going-out-independently-teens"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "range": {"HSE": "no age given"}, "detail": {"HSE": "Not to leave a party or club alone, or let a friend leave alone.", "RCN": "A rule might be that your teen always needs to be with a friend.", "KH": "At a party, go with a friend and look out for each other all night."}},
  {"id": "O11", "section": "out", "text": "Teach your teen to stay alert when out: stick to well-lit places with plenty of people around.", "says": {"RCN": ["rcn-going-out-independently-teens"]}, "safety": true, "detail": {"RCN": "And take headphones out and look around when crossing the street."}},
  {"id": "O12", "section": "out", "text": "If your teen feels in danger, for example if someone is following them, they should go to a busy place and tell someone safe.", "says": {"RCN": ["rcn-going-out-independently-teens"]}, "safety": true},
  {"id": "O13", "section": "out", "text": "Your teen should never get into a car with someone they don't know.", "says": {"AAP": ["aap-teen-driving"], "RCN": ["rcn-going-out-independently-teens"]}, "safety": true, "detail": {"AAP": "No hitchhiking, and no picking up hitchhikers unless it is someone they know well."}},
  {"id": "O14", "section": "out", "text": "Get to know your teen's friends and their parents.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-teen-parties"], "RCN": ["rcn-risky-behaviour", "rcn-privacy-trust-teen-years"], "SST": ["sst-10-gode-raad-alkohol", "sst-tf-relation-overvaagning"], "AEP": ["aep-prevenir-alcohol-adolescentes"], "KH": ["kidshealth-parenting-teens-know-what-up-to", "kidshealth-parenting-teens-quality-time"]}, "range": {"HSE": "no age given", "SST": "no age given", "AEP": "no age given"}, "detail": {"AAP": "Getting to know other parents is the best way to prevent underage drinking.", "RCN": "Make your teen's friends welcome in your home.", "SST": "Talk with the other parents in the class or friendship group about shared rules on alcohol."}},
  {"id": "O16", "section": "out", "text": "Balance knowing what your teen is up to with respect for their privacy.", "says": {"RCN": ["rcn-privacy-trust-teen-years"], "SST": ["sst-tf-relation-overvaagning"], "KH": ["kidshealth-parenting-teens-know-what-up-to"]}, "range": {"SST": "no age given"}, "detail": {"RCN": "Too little monitoring leaves teenagers without the support they need to make safe decisions; too much says you don't trust them.", "SST": "A trusting relationship works better than watching or controlling your teen."}},
  {"id": "P1", "section": "parties", "text": "Before your teen goes to a party, find out whose party it is, where it is, and whether an adult will be supervising.", "says": {"AAP": ["aap-teen-parties"], "RCN": ["rcn-privacy-trust-teen-years"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "detail": {"AAP": "Call the host's parents to check that a parent will be home and supervising the whole time.", "KH": "Better still, phone the host's parents yourself."}},
  {"id": "P3", "section": "parties", "text": "If your teen can't tell you these things, or no adult will be there, they shouldn't go.", "says": {"AAP": ["aap-teen-parties"], "KH": ["kidshealth-parenting-teens-know-what-up-to", "kidshealth-parenting-teens-parties"]}, "safety": true},
  {"id": "P4", "section": "parties", "text": "Wait up for your teen to come home after a party.", "says": {"AAP": ["aap-teen-parties", "aap-teen-curfews"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "detail": {"AAP": "A good way to check the time and talk about the evening. Or ask your teen to say good night when they come in, even if they have to wake you.", "KH": "Check they are home on time and that they are OK."}},
  {"id": "P5", "section": "parties", "text": "If your teen is staying the night somewhere after a party, check with the adults there.", "says": {"AAP": ["aap-teen-parties"], "KH": ["kidshealth-parenting-teens-know-what-up-to", "kidshealth-parenting-teens-parties"]}, "safety": true, "detail": {"AAP": "Check that the friend's parents will be home.", "KH": "Talk with one of the adults there and check the sleeping arrangements."}},
  {"id": "P6", "section": "parties", "text": "If you host a party, make sure there are enough adults to supervise it.", "says": {"AAP": ["aap-teen-parties"], "RCN": ["rcn-teenage-party"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "detail": {"AAP": "Keep parties small: 10 to 15 teenagers for each adult, with at least one adult there at all times.", "KH": "Ask neighbours or friends to help."}},
  {"id": "P7", "section": "parties", "text": "When you host, invite guests only and turn away gatecrashers.", "says": {"AAP": ["aap-teen-parties"], "RCN": ["rcn-teenage-party"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "detail": {"RCN": "Have adults answer the door.", "KH": "Also turn away anyone already drunk or aggressive."}},
  {"id": "P8", "section": "parties", "text": "If you host, agree the party's rules with your teen beforehand.", "says": {"AAP": ["aap-teen-parties"], "RCN": ["rcn-teenage-party"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "detail": {"AAP": "Including a start and end time, and rooms that are off-limits.", "KH": "For example start and end times, who's coming, who will supervise, and what happens if rules are broken."}},
  {"id": "P9", "section": "parties", "text": "If you host, you are responsible for the young people at the party: check the law where you live.", "says": {"AAP": ["aap-teen-parties"], "RCN": ["rcn-teenage-party"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "detail": {"AAP": "Parents can be held liable, for example if alcohol is served to a minor or someone is injured.", "RCN": "You have a legal duty of care to keep everyone safe."}},
  {"id": "P10", "section": "parties", "text": "Stay around during the party so you can see how it's going, for example by serving food.", "says": {"AAP": ["aap-teen-parties"], "RCN": ["rcn-teenage-party"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true},
  {"id": "P11", "section": "parties", "text": "Check how your guests are getting home, and make sure they get home safely.", "says": {"AAP": ["aap-teen-parties"], "RCN": ["rcn-teenage-party"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "detail": {"AAP": "Make sure anyone who arrives already drunk or high gets home safely.", "RCN": "Let them use your phone to call for a lift, offer to book a taxi, or have spare bedding ready."}},
  {"id": "K1", "section": "risk", "text": "Some risk-taking is a normal part of growing up.", "says": {"RCN": ["rcn-risky-behaviour"], "NL": ["nji-jongere-risicogedrag"], "UNICEF": ["unicef-teens-risky-behaviour"]}, "range": {"NL": "Jongere (16+)", "UNICEF": "no age given"}, "detail": {"RCN": "It's how teenagers explore their limits and test their abilities. It peaks at around 15 to 16.", "UNICEF": "Pushing boundaries is how teenagers become independent."}},
  {"id": "K2", "section": "risk", "text": "Teenagers can act on impulse without thinking through the consequences, especially with friends.", "says": {"AAP": ["aap-stages-of-adolescence"], "RCN": ["rcn-risky-behaviour"], "NL": ["nji-jongere-risicogedrag"], "UNICEF": ["unicef-teens-risky-behaviour"]}, "range": {"AAP": "14 to 17 years (section 'Middle Adolescence')", "NL": "Jongere (16+)", "UNICEF": "no age given"}, "detail": {"RCN": "They may also take risks to fit in with a group.", "UNICEF": "They reason more carefully about risk with adults or when things are calm."}},
  {"id": "K4", "section": "risk", "text": "Talk with your teen about the risks and consequences of risky behaviour.", "says": {"AAP": ["aap-stages-of-adolescence"], "RCN": ["rcn-risky-behaviour"], "NL": ["nji-jongere-risicogedrag"], "UNICEF": ["unicef-teens-risky-behaviour"]}, "safety": true, "range": {"NL": "Jongere (16+)", "UNICEF": "no age given"}, "detail": {"RCN": "Without it coming across as a lecture.", "NL": "Ask your teen to think of the possible risks themselves.", "UNICEF": "Talk about making safe choices when you're not around."}},
  {"id": "K5", "section": "risk", "text": "Explain your rules as being about your teen's safety.", "says": {"AAP": ["aap-teen-curfews", "aap-next-stop-adulthood"], "UNICEF": ["unicef-teens-risky-behaviour"]}, "safety": true, "range": {"UNICEF": "no age given"}, "detail": {"AAP": "A curfew is about your teen's safety, not punishment; presented that way, it is more likely to be accepted.", "UNICEF": "Talking about keeping themselves safe works better than talk of rules, morals or laws."}},
  {"id": "K8", "section": "risk", "text": "Help your teen plan what to say or do to get out of a risky situation without losing face.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "RCN": ["rcn-going-out-independently-teens", "rcn-risky-behaviour"], "NL": ["nji-jongere-risicogedrag"], "UNICEF": ["unicef-teens-risky-behaviour"]}, "safety": true, "range": {"HSE": "no age given", "NL": "Jongere (16+)", "UNICEF": "no age given"}, "detail": {"HSE": "Things they can say if they feel pressure to drink or use drugs.", "RCN": "For example, 'I've got a big game tomorrow'.", "UNICEF": "Let your teen blame you: they'd love to, but they'll get in trouble with their parents."}},
  {"id": "K10", "section": "risk", "text": "Keeping a reasonable eye on your teen lowers the chance of dangerous risk-taking.", "says": {"RCN": ["rcn-risky-behaviour", "rcn-privacy-trust-teen-years"], "UNICEF": ["unicef-teens-risky-behaviour"], "KH": ["kidshealth-parenting-teens-know-what-up-to"]}, "safety": true, "range": {"UNICEF": "no age given"}, "detail": {"KH": "Teenagers with a variety of adults watching out for them are less likely to do unsafe things: relatives, family friends or neighbours can help when you can't be there."}},
  {"id": "K6", "section": "risk", "text": "A close relationship with your teen helps keep them safe: they're more likely to come to you for help.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-talk-teen-drugs-alcohol"], "RCN": ["rcn-risky-behaviour", "rcn-privacy-trust-teen-years"], "SST": ["sst-tf-relation-overvaagning"]}, "range": {"HSE": "no age given", "SST": "no age given"}, "detail": {"AAP": "Trust is protective; scare tactics can make teens less likely to come to you when they're in trouble.", "SST": "Being involved in your teen's daily life helps protect against alcohol, tobacco and drugs."}},
  {"id": "K7", "section": "risk", "text": "If your teen tells you about something risky, listen without judging, so they keep coming to you.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "NL": ["nji-jongere-risicogedrag"], "SST": ["sst-tf-relation-overvaagning"], "KH": ["kidshealth-parenting-teens-know-what-up-to"]}, "range": {"HSE": "no age given", "NL": "Jongere (16+)", "SST": "no age given"}, "detail": {"SST": "Don't punish honesty."}},
  {"id": "K9", "section": "risk", "text": "If your teen isn't keeping safe, step their freedom back for a while, to a level they've managed well.", "says": {"AAP": ["aap-teen-curfews"], "RCN": ["rcn-going-out-independently-teens"], "UNICEF": ["unicef-teens-risky-behaviour"]}, "safety": true, "range": {"AAP": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "For example, go back to an earlier curfew for a few weeks.", "UNICEF": "Explain that if they can't keep themselves safe, it becomes your job, which may mean less freedom."}},
  {"id": "W1", "section": "wheels", "text": "Your teen should wear a helmet every time they ride a bike.", "says": {"CPS": ["cps-bike-helmets"], "AEP": ["aep-prevencion-accidentes-trafico", "aep-bicicleta-uso-seguro"]}, "safety": true, "range": {"CPS": "no age given", "AEP": "no age given"}, "detail": {"CPS": "Also for in-line skating, skateboarding and scooters."}},
  {"id": "W2", "section": "wheels", "text": "Choose a helmet that meets a safety standard: look for the label.", "says": {"CPS": ["cps-bike-helmets"]}, "safety": true, "range": {"CPS": "no age given"}},
  {"id": "W3", "section": "wheels", "text": "The helmet must fit properly and be fastened.", "says": {"CPS": ["cps-bike-helmets"], "AEP": ["aep-prevencion-accidentes-trafico"]}, "safety": true, "range": {"CPS": "no age given", "AEP": "no age given"}, "detail": {"CPS": "The straps go in front of and behind the ears and fasten snugly under the chin.", "AEP": "An unfastened helmet is no use."}},
  {"id": "W7", "section": "wheels", "text": "When riding, your teen should wear bright or reflective clothing so others can see them.", "says": {"AEP": ["aep-bicicleta-uso-seguro"]}, "safety": true, "range": {"AEP": "no age given"}, "detail": {"AEP": "Reflective items on clothing and on the bike."}},
  {"id": "W8", "section": "wheels", "text": "Your teen shouldn't use a phone or wear headphones while riding.", "says": {"AEP": ["aep-bicicleta-uso-seguro"]}, "safety": true, "range": {"AEP": "no age given"}, "detail": {"AEP": "In Spain both are against the law on a bike."}},
  {"id": "W10", "section": "wheels", "text": "When riding on the road, your teen should follow the road rules.", "says": {"AEP": ["aep-bicicleta-uso-seguro"]}, "safety": true, "range": {"AEP": "no age given"}, "detail": {"AEP": "Use bike lanes where there are any (recommended, not compulsory)."}},
  {"id": "ES1", "section": "wheels", "text": "Teenagers under 16 shouldn't ride e-scooters or e-bikes, or ride on them as passengers.", "says": {"CPS": ["cps-e-scooters-bikes"]}, "safety": true, "range": {"CPS": "its line on under-16s"}, "detail": {"CPS": "Most under-16s don't have the strength, coordination or experience to control them safely. Bikes and scooters without a motor are safer."}},
  {"id": "ORV1", "section": "wheels", "text": "Teenagers under 16 shouldn't drive off-road vehicles, such as quad bikes.", "says": {"CPS": ["cps-off-road-vehicles"]}, "safety": true, "range": {"CPS": "its line on under-16s"}, "detail": {"CPS": "They don't yet have the knowledge, strength, judgement and maturity. Passengers aren't recommended on any quad bike, and riders need a motorcycle-standard helmet, not a bike helmet."}},
  {"id": "D1", "section": "driving", "text": "A learner driver needs plenty of supervised practice: give your teen as much as you can.", "says": {"AAP": ["aap-teen-driving"], "RCN": ["rcn-learning-to-drive"]}, "safety": true, "range": {"RCN": "15-18 years"}, "detail": {"AAP": "Driving courses often give about 6 hours on the road; becoming reasonably skilled takes closer to 50.", "RCN": "Practice with you is free and works well."}},
  {"id": "D2", "section": "driving", "text": "Start with the basics on quiet roads, then build up to harder conditions, such as night, rain and fast roads.", "says": {"AAP": ["aap-teen-driving"], "RCN": ["rcn-learning-to-drive"]}, "safety": true, "range": {"RCN": "15-18 years"}},
  {"id": "D3", "section": "driving", "text": "Stay calm during lessons: if something goes wrong, ask your teen to pull over, then talk it through calmly.", "says": {"AAP": ["aap-teen-driving"], "RCN": ["rcn-learning-to-drive"]}, "safety": true, "range": {"RCN": "15-18 years"}},
  {"id": "D5", "section": "driving", "text": "Set clear rules for driving before your teen drives on their own.", "says": {"AAP": ["aap-teen-driving"], "RCN": ["rcn-learning-to-drive"]}, "safety": true, "range": {"RCN": "15-18 years"}, "detail": {"AAP": "With penalties for breaking them, agreed with your teen's input.", "RCN": "For example, whether they can drive on fast roads or in bad weather."}},
  {"id": "D7", "section": "driving", "text": "Inexperience, speed, distractions such as phones, and driving at night all raise a young driver's risk of crashing.", "says": {"AAP": ["aap-teen-driving"], "RCN": ["rcn-learning-to-drive"]}, "safety": true, "range": {"RCN": "15-18 years"}, "detail": {"AAP": "Lack of experience is the main reason for teenagers' poor safety record.", "RCN": "Inexperience is the biggest risk, and speed the biggest killer of young drivers."}},
  {"id": "D8", "section": "driving", "text": "Limit how many friends a new driver can carry.", "says": {"AAP": ["aap-teen-driving"]}, "safety": true, "detail": {"AAP": "No more than two friends at a time, and think about no friends at all for the first few months."}},
  {"id": "D9", "section": "driving", "text": "Your teen shouldn't use a phone while driving, even hands-free.", "says": {"AAP": ["aap-teen-driving"]}, "safety": true},
  {"id": "D10", "section": "driving", "text": "Everyone in the car should wear a seat belt on every trip.", "says": {"AAP": ["aap-teen-driving"], "AEP": ["aep-prevencion-accidentes-trafico"]}, "safety": true, "range": {"AEP": "no age given"}, "detail": {"AEP": "Even on very short trips, and in the back seats."}},
  {"id": "D11", "section": "driving", "text": "Your teen should never drive after drinking alcohol or using drugs.", "says": {"AAP": ["aap-teen-driving", "aap-talk-teen-drugs-alcohol"], "CPS": ["cps-cannabis"], "RCN": ["rcn-alcohol-underage-drinking"]}, "safety": true, "range": {"CPS": "no age given"}, "detail": {"CPS": "Make sure they understand the dangers of driving after using cannabis."}},
  {"id": "D12", "section": "driving", "text": "Your teen should never get into a car with a driver who has been drinking or using drugs.", "says": {"AAP": ["aap-teen-parties", "aap-teen-driving", "aap-talk-teen-drugs-alcohol"], "RCN": ["rcn-going-out-independently-teens", "rcn-alcohol-underage-drinking"]}, "safety": true},
  {"id": "D13", "section": "driving", "text": "Drive safely yourself: your teen learns from how you drive.", "says": {"AAP": ["aap-teen-driving"], "RCN": ["rcn-risky-behaviour", "rcn-learning-to-drive"], "KH": ["kidshealth-parenting-teens-role-model"]}, "safety": true, "detail": {"AAP": "No speeding, drinking and driving, or phones at the wheel, and seat belts at all times.", "KH": "If you drink and then drive, you show your teen it is OK."}},
  {"id": "D16", "section": "driving", "text": "If your teen uses a ride-share service, teach them to check the driver and car before getting in, and to share their trip with you.", "says": {"AAP": ["aap-talk-teen-drugs-alcohol"]}, "safety": true, "detail": {"AAP": "Check the driver's name, number plate and rating, and sit in the back."}},
  {"id": "H1", "section": "help", "text": "Tell your teen they can call you at any time to come and get them, with no questions asked.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-teen-parties", "aap-talk-teen-drugs-alcohol", "aap-underage-drinking-talk", "aap-checkup-13-years"], "RCN": ["rcn-going-out-independently-teens", "rcn-risky-behaviour"], "UNICEF": ["unicef-teens-risky-behaviour"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "range": {"HSE": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "For example if they feel uncomfortable at a party, school event or sleepover.", "RCN": "At any time, in any condition, and you won't be angry.", "UNICEF": "Promise you will never make them sorry they asked for help.", "KH": "Be available, whatever the time."}},
  {"id": "H2", "section": "help", "text": "Agree a code word or text your teen can send when they want you to get them, so they don't lose face.", "says": {"RCN": ["rcn-going-out-independently-teens", "rcn-risky-behaviour"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "detail": {"RCN": "For example, you then call back with a 'family emergency' that means they have to come home."}},
  {"id": "H3", "section": "help", "text": "When your teen calls for help, stay calm and leave the questions until later.", "says": {"AAP": ["aap-underage-drinking-talk", "aap-checkup-13-years"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "detail": {"AAP": "Bring them home first; talk when everyone is calmer and rested.", "KH": "Unless your teen is clearly upset, the time for questions is the next day."}},
  {"id": "H4", "section": "help", "text": "Make sure your teen has another trusted adult to call if they can't reach you.", "says": {"AAP": ["aap-talk-teen-drugs-alcohol", "aap-underage-drinking-talk"], "RCN": ["rcn-risky-behaviour"]}, "safety": true},
  {"id": "H5", "section": "help", "text": "If someone is in trouble or very unwell, call an ambulance.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "RCN": ["rcn-teenage-party"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "range": {"HSE": "no age given"}, "detail": {"HSE": "Tell your teen to call an adult or an ambulance if they or someone else is in trouble.", "RCN": "If someone at a party becomes unconscious, don't let other teenagers take them home."}},
  {"id": "H6", "section": "help", "text": "If a party you're hosting gets out of hand, call the police.", "says": {"RCN": ["rcn-teenage-party"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true},
  {"id": "H7", "section": "help", "text": "If your teen often does dangerous things and your efforts aren't helping, get professional help.", "says": {"RCN": ["rcn-risky-behaviour"], "UNICEF": ["unicef-teens-risky-behaviour"]}, "range": {"UNICEF": "no age given"}, "detail": {"RCN": "Start with your GP, who can refer you to a psychologist or other professional.", "UNICEF": "A mental health professional."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "out", theme: "safety", title: "Going out on their own", intro: "Advice for parents of teenagers between the 13th and 18th birthdays. Many bodies' pages give no age range; where a body's page is for part of 13 to 17 years, its age range is shown beside its name. Online safety is under Screens. Alcohol and drugs are outside this page's scope: bodies' own pages are linked under When to get help." },
  { id: "parties", theme: "safety", title: "Parties", intro: "Keeping teenagers safe at parties, whether your teen is going to one or you are hosting. Alcohol and drugs, including at parties, are outside this page's scope: bodies' own pages are linked under When to get help." },
  { id: "risk", theme: "safety", title: "Risk-taking" },
  { id: "wheels", theme: "safety", title: "Bikes, e-scooters and helmets" },
  { id: "driving", theme: "safety", title: "Learning to drive and being a passenger", intro: "The age at which teenagers can start learning to drive depends on where you live. Raising Children Network's page is for 15 to 18 years; the AAP's driving page is on its teen pages (12 to 18)." },
  { id: "help", theme: "help", title: "If things go wrong" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [
  {"section": "help", "kind": "substances", "says": {"NHS": ["nhs-young-people-vaping"], "HSE": ["hse-talking-about-alcohol-drugs", "hse-preventing-alcohol-drug-use", "hse-if-child-uses-alcohol-drugs", "hse-vaping-young-people"], "AAP": ["aap-talk-teen-drugs-alcohol", "aap-underage-drinking-talk", "aap-e-cigarettes-vaping"], "CPS": ["cps-cannabis", "cps-vaping", "cps-smoking-child-or-teen", "cps-inhalant-abuse"], "RCN": ["rcn-alcohol-underage-drinking", "rcn-teen-drug-use", "rcn-vaping-teens"], "NL": ["nji-opvoeding-middelenmisbruik", "nji-middelengebruik-vragen-ouders"], "SST": ["sst-unge-og-alkohol", "sst-10-gode-raad-alkohol", "sst-tf-aftaler-om-alkohol", "sst-tf-indflydelse-alkoholvaner", "sst-tf-aftaler-stoffer", "sst-tf-hjernen-alkohol", "sst-nikotin-til-foraeldre"], "AEP": ["aep-prevenir-alcohol-adolescentes", "aep-se-droga-mi-hijo", "aep-es-vapeo-seguro"], "1177": ["1177-vitt-snus-och-vejp"], "HPB": ["hpb-smoking-alcohol-drugs-teens", "hpb-teen-vaping-smoking", "hpb-teen-drug-abuse"], "KH": ["kidshealth-teens-talk-about-drugs", "kidshealth-teens-alcohol-young-people", "kidshealth-teens-alcohol-guidelines", "kidshealth-teens-alcohol-facts", "kidshealth-vaping-young-people", "kidshealth-parenting-teens-when-things-go-wrong"]}},
];

/** This topic, for the age page (themes.ts, and the 13–17 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "safety", title: "Keeping your teenager safe", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [156, 216];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "O1": {"AAP": [[144, 216], null], "RCN": [[144, 228]]},
  "O2": {"HSE": [null], "AAP": [[144, 216], null], "RCN": [[108, 228], [132, 228], [144, 228]], "KH": [[156, 228]]},
  "O3": {"AAP": [[144, 216], null], "RCN": [[108, 228], [144, 228]], "SST": [null], "AEP": [null], "KH": [[156, 228]]},
  "O4": {"HSE": [null], "AAP": [null], "RCN": [[132, 228], [144, 228]], "NL": [[192, 264]], "KH": [[156, 228]]},
  "O5": {"AAP": [[144, 216], null], "RCN": [[132, 228], [144, 228]], "KH": [[156, 228]]},
  "O6": {"AAP": [[144, 216]], "KH": [[156, 228]]},
  "O7": {"HSE": [null], "RCN": [[144, 228]], "KH": [[156, 228]]},
  "O8": {"HSE": [null], "AAP": [[144, 216], null], "RCN": [[108, 228], [144, 228]], "KH": [[156, 228]]},
  "O9": {"HSE": [null], "SST": [null], "KH": [[156, 228]]},
  "O10": {"HSE": [null], "RCN": [[144, 228]], "KH": [[156, 228]]},
  "O11": {"RCN": [[144, 228]]},
  "O12": {"RCN": [[144, 228]]},
  "O13": {"AAP": [[144, 216]], "RCN": [[144, 228]]},
  "O14": {"HSE": [null], "AAP": [[144, 216]], "RCN": [[108, 228], [132, 228]], "SST": [null], "AEP": [null], "KH": [[156, 228]]},
  "O16": {"RCN": [[108, 228]], "SST": [null], "KH": [[156, 228]]},
  "P1": {"AAP": [[144, 216]], "RCN": [[108, 228]], "KH": [[156, 228]]},
  "P3": {"AAP": [[144, 216]], "KH": [[156, 228]]},
  "P4": {"AAP": [[144, 216], null], "KH": [[156, 228]]},
  "P5": {"AAP": [[144, 216]], "KH": [[156, 228]]},
  "P6": {"AAP": [[144, 216]], "RCN": [[144, 228]], "KH": [[156, 228]]},
  "P7": {"AAP": [[144, 216]], "RCN": [[144, 228]], "KH": [[156, 228]]},
  "P8": {"AAP": [[144, 216]], "RCN": [[144, 228]], "KH": [[156, 228]]},
  "P9": {"AAP": [[144, 216]], "RCN": [[144, 228]], "KH": [[156, 228]]},
  "P10": {"AAP": [[144, 216]], "RCN": [[144, 228]], "KH": [[156, 228]]},
  "P11": {"AAP": [[144, 216]], "RCN": [[144, 228]], "KH": [[156, 228]]},
  "K1": {"RCN": [[132, 228]], "NL": [[192, 264]], "UNICEF": [null]},
  "K2": {"AAP": [[168, 216]], "RCN": [[132, 228]], "NL": [[192, 264]], "UNICEF": [null]},
  "K4": {"AAP": [[144, 216]], "RCN": [[132, 228]], "NL": [[192, 264]], "UNICEF": [null]},
  "K5": {"AAP": [[144, 216], null], "UNICEF": [null]},
  "K8": {"HSE": [null], "RCN": [[132, 228], [144, 228]], "NL": [[192, 264]], "UNICEF": [null]},
  "K10": {"RCN": [[108, 228], [132, 228]], "UNICEF": [null], "KH": [[156, 228]]},
  "K6": {"HSE": [null], "AAP": [[144, 216]], "RCN": [[108, 228], [132, 228]], "SST": [null]},
  "K7": {"HSE": [null], "NL": [[192, 264]], "SST": [null], "KH": [[156, 228]]},
  "K9": {"AAP": [null], "RCN": [[144, 228]], "UNICEF": [null]},
  "W1": {"CPS": [null], "AEP": [null]},
  "W2": {"CPS": [null]},
  "W3": {"CPS": [null], "AEP": [null]},
  "W7": {"AEP": [null]},
  "W8": {"AEP": [null]},
  "W10": {"AEP": [null]},
  "ES1": {"CPS": [[0, 192]]},
  "ORV1": {"CPS": [[0, 192]]},
  "D1": {"AAP": [[144, 216]], "RCN": [[180, 228]]},
  "D2": {"AAP": [[144, 216]], "RCN": [[180, 228]]},
  "D3": {"AAP": [[144, 216]], "RCN": [[180, 228]]},
  "D5": {"AAP": [[144, 216]], "RCN": [[180, 228]]},
  "D7": {"AAP": [[144, 216]], "RCN": [[180, 228]]},
  "D8": {"AAP": [[144, 216]]},
  "D9": {"AAP": [[144, 216]]},
  "D10": {"AAP": [[144, 216]], "AEP": [null]},
  "D11": {"AAP": [[144, 216]], "CPS": [null], "RCN": [[144, 228]]},
  "D12": {"AAP": [[144, 216]], "RCN": [[144, 228]]},
  "D13": {"AAP": [[144, 216]], "RCN": [[132, 228], [180, 228]], "KH": [[156, 228]]},
  "D16": {"AAP": [[144, 216]]},
  "H1": {"HSE": [null], "AAP": [[144, 216], [156, 168]], "RCN": [[132, 228], [144, 228]], "UNICEF": [null], "KH": [[156, 228]]},
  "H2": {"RCN": [[132, 228], [144, 228]], "KH": [[156, 228]]},
  "H3": {"AAP": [[144, 216], [156, 168]], "KH": [[156, 228]]},
  "H4": {"AAP": [[144, 216]], "RCN": [[132, 228]]},
  "H5": {"HSE": [null], "RCN": [[144, 228]], "KH": [[156, 228]]},
  "H6": {"RCN": [[144, 228]], "KH": [[156, 228]]},
  "H7": {"RCN": [[132, 228]], "UNICEF": [null]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [

];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {

};
// Points whose agreement holds for only part of 3 to 5 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"ES1": {"from": 156, "to": 192, "words": "under 16"}, "ORV1": {"from": 156, "to": 192, "words": "under 16"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "unicef-teens-risky-behaviour", body: "UNICEF", flag: "no date shown" },
  { ref: "nji-jongere-risicogedrag", body: "NL", flag: "no date shown" },
  { ref: "aep-prevencion-accidentes-trafico", body: "AEP", flag: "no date shown" },
  { ref: "aep-bicicleta-uso-seguro", body: "AEP", flag: "no date shown" },
  { ref: "aap-next-stop-adulthood", body: "AAP", flag: "last Updated 11/17/2009: older than 10 years" },
  { ref: "aap-disciplining-older-children", body: "AAP", flag: "last Updated 11/21/2015: older than 10 years" },
  { ref: "aep-prevenir-alcohol-adolescentes", body: "AEP", flag: "no date shown" },
  { ref: "nhs-young-people-vaping", body: "NHS", flag: "no date shown" },
  { ref: "cps-inhalant-abuse", body: "CPS", flag: "last updated: November 2017: older than 10 years" },
  { ref: "nji-opvoeding-middelenmisbruik", body: "NL", flag: "no date shown" },
  { ref: "nji-middelengebruik-vragen-ouders", body: "NL", flag: "no date shown" },
  { ref: "sst-unge-og-alkohol", body: "SST", flag: "no date shown" },
  { ref: "sst-nikotin-til-foraeldre", body: "SST", flag: "no date shown" },
  { ref: "aep-se-droga-mi-hijo", body: "AEP", flag: "no date shown" },
  { ref: "aep-es-vapeo-seguro", body: "AEP", flag: "no date shown" },
  { ref: "1177-vitt-snus-och-vejp", body: "1177", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 19 Dec 2026; ledgers: project files parenting/13-18y/saved-A.tsv to saved-D.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
