// Alcohol, smoking, vaping and drugs, 13–17 years (13th to 18th birthday): what public health and professional
// bodies advise parents about talking with teenagers, family rules and their own example, parties, what to do if
// worried, and where to get help.
// First pass, 19 Dec 2026, by Claude (Opus 5.5, high effort), under the owner's delegation of judgement calls (18 Dec
// 2026). Independent check to follow. For the 13–17 years page.
// Every tick was matched by program to the owner's copy; the exact words are in the project file parenting/13-18y/substances-13-17y-first-pass-quotes.md. This file is generated:
// change parenting/13-18y/scripts/build_substances.py and substances_ev.py (project files), not this file.
// Bodies: the NHS, Ireland's HSE, the American Academy of Pediatrics, the Canadian Paediatric Society, Raising Children
// Network, the Netherlands Youth Institute, the Danish Health Authority, the Spanish Paediatric Association, 1177,
// Singapore's Health Promotion Board, UNICEF and KidsHealth NZ (its own sentences only; its Parenting Teens pages are
// reproduced from Northland DHB's Whanau pack).
// Safety when going out and at parties (where teens are, getting home, supervision) is in the safety topic; this topic
// keeps the alcohol and drugs side. No pharmacology or medical detail: links only.
// Age rule for this band (brief, 19 Dec 2026): a page counts if its range covers all of 13–17, starts inside the band
// and runs to the 18th birthday or later, or lies wholly inside it; not if it starts before 13 and ends before 18. A
// page with no age counts as "no age given"; a line that states its own age counts for that age. Safeguard for wide
// bands (owner's decision, 6 Dec 2026): SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Calls (detail in the quotes file): UNICEF's risky behaviour page (a Q&A with one psychologist) and the AAP's pages by
// one named paediatrician count as their bodies'; 1177's "Vitt snus och vejp" (Region Uppsala content on 1177) counts
// as 1177; KidsHealth NZ's guidance for 15 to 17-year-olds who do drink is a note on R9, not a "Bodies differ" side.
// Most points rest on three or more bodies; R15, P5, P7, P8, W17a and W17b are safety-related. No "Bodies differ" point.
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
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-talk-to-your-teenager", "nhs-young-people-vaping"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-talking-about-alcohol-drugs", "hse-preventing-alcohol-drug-use", "hse-if-child-uses-alcohol-drugs", "hse-vaping-young-people"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-talk-teen-drugs-alcohol", "aap-underage-drinking-talk", "aap-e-cigarettes-vaping", "aap-teen-parties", "aap-teen-curfews"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-vaping", "cps-smoking-child-or-teen", "cps-cannabis", "cps-inhalant-abuse"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-alcohol-underage-drinking", "rcn-teen-drug-use", "rcn-vaping-teens", "rcn-teenage-party", "rcn-risky-behaviour", "rcn-going-out-independently-teens", "rcn-peer-influence", "rcn-privacy-trust-teen-years"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-jongere-risicogedrag", "nji-opvoeding-middelenmisbruik", "nji-middelengebruik-vragen-ouders"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-tf-aftaler-om-alkohol", "sst-tf-indflydelse-alkoholvaner", "sst-tf-aftaler-stoffer", "sst-tf-relation-overvaagning", "sst-tf-hjernen-alkohol", "sst-unge-og-alkohol", "sst-10-gode-raad-alkohol", "sst-nikotin-til-foraeldre"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-prevenir-alcohol-adolescentes", "aep-se-droga-mi-hijo", "aep-es-vapeo-seguro"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["1177-vitt-snus-och-vejp"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-teen-vaping-smoking", "hpb-teen-drug-abuse", "hpb-smoking-alcohol-drugs-teens"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-teens-risky-behaviour"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-teens-alcohol-young-people", "kidshealth-teens-alcohol-guidelines", "kidshealth-teens-alcohol-facts", "kidshealth-teens-talk-about-drugs", "kidshealth-parenting-teens-parties", "kidshealth-parenting-teens-teenage-brain", "kidshealth-vaping-young-people", "kidshealth-parenting-teens-role-model", "kidshealth-parenting-teens-when-things-go-wrong", "kidshealth-parenting-teens-introduction", "kidshealth-parenting-teens-boundaries"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "SST", "AEP", "1177"];

export type Section = "normal" | "talking" | "rules" | "parties" | "worried" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/13-18y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N1", "section": "normal", "text": "Many teenagers try alcohol, smoking or vaping, and some experiment with drugs.", "says": {"HSE": ["hse-if-child-uses-alcohol-drugs"], "RCN": ["rcn-alcohol-underage-drinking", "rcn-teen-drug-use"], "NL": ["nji-middelengebruik-vragen-ouders"], "HPB": ["hpb-smoking-alcohol-drugs-teens"], "KH": ["kidshealth-teens-alcohol-young-people", "kidshealth-parenting-teens-when-things-go-wrong"]}, "range": {"HSE": "no age given", "NL": "no age given", "HPB": "no age given"}, "detail": {"HSE": "Many young people who experiment don't go on to have problems."}},
  {"id": "N7", "section": "normal", "text": "Teenagers may try alcohol, smoking, vaping or drugs to fit in with their friends.", "says": {"AAP": ["aap-underage-drinking-talk"], "CPS": ["cps-smoking-child-or-teen"], "RCN": ["rcn-alcohol-underage-drinking", "rcn-vaping-teens"], "NL": ["nji-jongere-risicogedrag"], "AEP": ["aep-se-droga-mi-hijo"], "HPB": ["hpb-teen-vaping-smoking", "hpb-smoking-alcohol-drugs-teens"]}, "range": {"CPS": "no age given", "NL": "Jongere (16+)", "AEP": "no age given", "HPB": "no age given"}},
  {"id": "N8", "section": "normal", "text": "Some teenagers use alcohol, smoking, vaping or drugs to cope with stress or difficult feelings.", "says": {"AAP": ["aap-underage-drinking-talk"], "CPS": ["cps-cannabis"], "RCN": ["rcn-alcohol-underage-drinking", "rcn-vaping-teens"], "AEP": ["aep-se-droga-mi-hijo"], "HPB": ["hpb-teen-vaping-smoking", "hpb-teen-drug-abuse", "hpb-smoking-alcohol-drugs-teens"]}, "range": {"CPS": "no age given", "AEP": "no age given", "HPB": "no age given"}},
  {"id": "N2", "section": "normal", "text": "It's safest for young people not to drink alcohol at all before they're 18.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "RCN": ["rcn-alcohol-underage-drinking", "rcn-teenage-party"], "NL": ["nji-middelengebruik-vragen-ouders"], "SST": ["sst-unge-og-alkohol"], "KH": ["kidshealth-teens-alcohol-guidelines", "kidshealth-teens-alcohol-facts"]}, "range": {"HSE": "no age given", "NL": "no age given", "SST": "no age given"}, "detail": {"HSE": "No amount of alcohol or drugs is safe for people under 18.", "RCN": "There's no safe level of alcohol use for young people under 18."}},
  {"id": "N3", "section": "normal", "text": "Alcohol and drugs can harm the teenage brain, which is still developing.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-underage-drinking-talk"], "CPS": ["cps-cannabis"], "RCN": ["rcn-alcohol-underage-drinking", "rcn-teen-drug-use"], "SST": ["sst-unge-og-alkohol"], "AEP": ["aep-prevenir-alcohol-adolescentes"], "KH": ["kidshealth-teens-talk-about-drugs", "kidshealth-parenting-teens-teenage-brain"]}, "range": {"HSE": "no age given", "CPS": "no age given", "SST": "no age given", "AEP": "no age given"}, "detail": {"HSE": "The brain keeps developing until around 25.", "CPS": "The brain develops into the early 20s, and cannabis can affect this."}},
  {"id": "N6", "section": "normal", "text": "The younger a teenager starts drinking, the more likely they are to have problems with alcohol later in life.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-talk-teen-drugs-alcohol", "aap-underage-drinking-talk"], "RCN": ["rcn-alcohol-underage-drinking"], "SST": ["sst-tf-hjernen-alkohol"], "KH": ["kidshealth-teens-alcohol-young-people", "kidshealth-parenting-teens-teenage-brain"]}, "range": {"HSE": "no age given", "SST": "no age given"}, "detail": {"AAP": "People who start drinking before 15 are more than 5 times as likely to have an alcohol use disorder later."}},
  {"id": "N13", "section": "normal", "text": "Alcohol and drugs affect judgement, so teenagers who use them are more likely to take risks or get hurt.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-teen-parties"], "CPS": ["cps-cannabis"], "RCN": ["rcn-alcohol-underage-drinking"], "SST": ["sst-tf-indflydelse-alkoholvaner"], "AEP": ["aep-prevenir-alcohol-adolescentes"]}, "range": {"HSE": "no age given", "CPS": "no age given", "SST": "no age given", "AEP": "no age given"}},
  {"id": "N4", "section": "normal", "text": "Vaping isn't safe for young people.", "says": {"NHS": ["nhs-young-people-vaping"], "HSE": ["hse-vaping-young-people"], "AAP": ["aap-e-cigarettes-vaping"], "CPS": ["cps-vaping"], "RCN": ["rcn-vaping-teens"], "AEP": ["aep-es-vapeo-seguro"], "KH": ["kidshealth-vaping-young-people"]}, "range": {"NHS": "no age given", "HSE": "no age given", "CPS": "no age given", "AEP": "no age given"}, "detail": {"HSE": "Children and young people are more at risk of the harms of vaping.", "AAP": "E-cigarettes are not a safe alternative to smoking."}},
  {"id": "N5", "section": "normal", "text": "Nicotine is very addictive, and once young people start it can be hard to stop.", "says": {"NHS": ["nhs-young-people-vaping"], "HSE": ["hse-vaping-young-people"], "AAP": ["aap-e-cigarettes-vaping"], "CPS": ["cps-vaping"], "RCN": ["rcn-vaping-teens"], "SST": ["sst-nikotin-til-foraeldre"], "AEP": ["aep-es-vapeo-seguro"], "1177": ["1177-vitt-snus-och-vejp"], "KH": ["kidshealth-vaping-young-people"]}, "range": {"NHS": "no age given", "HSE": "no age given", "CPS": "no age given", "SST": "no age given", "AEP": "no age given", "1177": "no age given"}, "detail": {"1177": "The younger you are when you start, the harder it can be to stop."}},
  {"id": "N10", "section": "normal", "text": "Parents have a big influence on whether their teenager drinks, smokes, vapes or uses drugs.", "says": {"AAP": ["aap-talk-teen-drugs-alcohol", "aap-underage-drinking-talk"], "RCN": ["rcn-alcohol-underage-drinking"], "NL": ["nji-opvoeding-middelenmisbruik"], "SST": ["sst-tf-indflydelse-alkoholvaner", "sst-nikotin-til-foraeldre"], "KH": ["kidshealth-teens-alcohol-young-people"]}, "range": {"NL": "no age given", "SST": "no age given"}, "detail": {"AAP": "Parents are the main reason children decide not to drink.", "NL": "Children do take their parents' views into account, more than many parents think."}},
  {"id": "C1", "section": "normal", "text": "A close, caring relationship with you helps protect your teen from alcohol and drug problems.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-talk-teen-drugs-alcohol"], "RCN": ["rcn-alcohol-underage-drinking", "rcn-risky-behaviour"], "SST": ["sst-tf-relation-overvaagning"], "AEP": ["aep-se-droga-mi-hijo"]}, "range": {"HSE": "no age given", "SST": "no age given", "AEP": "no age given"}, "detail": {"HSE": "It makes it easier for your teen to handle peer pressure and strong feelings without turning to alcohol or drugs.", "SST": "Parents being involved in their teenager's everyday life protects against alcohol, tobacco and drug use."}},
  {"id": "T2", "section": "talking", "text": "Start talking about alcohol and drugs early, before your teen is likely to try them.", "says": {"AAP": ["aap-talk-teen-drugs-alcohol", "aap-underage-drinking-talk"], "CPS": ["cps-smoking-child-or-teen"], "HPB": ["hpb-smoking-alcohol-drugs-teens"], "KH": ["kidshealth-teens-alcohol-young-people"]}, "range": {"CPS": "no age given", "HPB": "no age given"}, "detail": {"AAP": "Start talking about alcohol at around 9.", "CPS": "It's never too early or too late to talk about smoking and vaping."}},
  {"id": "T1", "section": "talking", "text": "Keep talking about alcohol and drugs regularly, rather than having one big talk.", "says": {"HSE": ["hse-talking-about-alcohol-drugs", "hse-preventing-alcohol-drug-use", "hse-vaping-young-people"], "AAP": ["aap-talk-teen-drugs-alcohol", "aap-underage-drinking-talk"], "CPS": ["cps-vaping"], "NL": ["nji-middelengebruik-vragen-ouders"], "SST": ["sst-tf-indflydelse-alkoholvaner"], "HPB": ["hpb-teen-drug-abuse"], "KH": ["kidshealth-teens-alcohol-young-people"]}, "range": {"HSE": "no age given", "CPS": "no age given", "NL": "no age given", "SST": "no age given", "HPB": "no age given"}, "detail": {"HSE": "Regular, open conversations are one of the most effective ways to prevent use.", "AAP": "What matters most is lots of small conversations over time."}},
  {"id": "T3", "section": "talking", "text": "Use everyday moments to bring the subject up, such as something on TV or in the news.", "says": {"HSE": ["hse-talking-about-alcohol-drugs", "hse-vaping-young-people"], "AAP": ["aap-talk-teen-drugs-alcohol"], "CPS": ["cps-vaping"], "RCN": ["rcn-alcohol-underage-drinking"], "AEP": ["aep-prevenir-alcohol-adolescentes"], "HPB": ["hpb-smoking-alcohol-drugs-teens"], "KH": ["kidshealth-teens-talk-about-drugs"]}, "range": {"HSE": "no age given", "CPS": "no age given", "AEP": "no age given", "HPB": "no age given"}, "detail": {"HSE": "You don't need to sit down for a specific talk.", "AAP": "For example in the car or while washing up."}},
  {"id": "T9", "section": "talking", "text": "Find out the facts yourself, so you can talk about them with your teen.", "says": {"AAP": ["aap-talk-teen-drugs-alcohol"], "CPS": ["cps-vaping", "cps-inhalant-abuse"], "RCN": ["rcn-alcohol-underage-drinking"], "SST": ["sst-tf-aftaler-om-alkohol"], "HPB": ["hpb-smoking-alcohol-drugs-teens"], "KH": ["kidshealth-teens-talk-about-drugs"]}, "range": {"CPS": "no age given", "SST": "no age given", "HPB": "no age given"}, "detail": {"AAP": "Keep up with what teenagers are actually using."}},
  {"id": "T8", "section": "talking", "text": "Give your teen accurate information about the risks of alcohol, smoking, vaping and drugs.", "says": {"NHS": ["nhs-young-people-vaping"], "HSE": ["hse-talking-about-alcohol-drugs"], "CPS": ["cps-smoking-child-or-teen", "cps-cannabis"], "RCN": ["rcn-alcohol-underage-drinking"], "NL": ["nji-opvoeding-middelenmisbruik"], "SST": ["sst-tf-aftaler-om-alkohol"], "1177": ["1177-vitt-snus-och-vejp"], "HPB": ["hpb-teen-vaping-smoking"], "KH": ["kidshealth-teens-talk-about-drugs"]}, "range": {"NHS": "no age given", "CPS": "no age given", "NL": "no age given", "SST": "no age given", "1177": "no age given", "HPB": "no age given"}, "detail": {"NHS": "Including the law on vaping, so they can make informed choices."}},
  {"id": "T5", "section": "talking", "text": "Ask your teen what they think and know, and listen to their answers.", "says": {"HSE": ["hse-talking-about-alcohol-drugs", "hse-vaping-young-people"], "AAP": ["aap-talk-teen-drugs-alcohol", "aap-underage-drinking-talk"], "CPS": ["cps-vaping"], "RCN": ["rcn-alcohol-underage-drinking"], "NL": ["nji-jongere-risicogedrag"], "SST": ["sst-tf-aftaler-om-alkohol"], "HPB": ["hpb-teen-drug-abuse", "hpb-smoking-alcohol-drugs-teens"]}, "range": {"CPS": "no age given", "NL": "Jongere (16+)", "SST": "no age given", "HPB": "no age given"}, "detail": {"AAP": "Try to listen as much as you talk.", "SST": "Listen, even if you disagree."}},
  {"id": "T6", "section": "talking", "text": "Keep it a conversation: try not to lecture or judge.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "AAP": ["aap-talk-teen-drugs-alcohol", "aap-underage-drinking-talk"], "CPS": ["cps-vaping"], "RCN": ["rcn-vaping-teens", "rcn-risky-behaviour"], "NL": ["nji-jongere-risicogedrag"], "SST": ["sst-tf-aftaler-om-alkohol", "sst-nikotin-til-foraeldre"]}, "range": {"NHS": "no age given", "CPS": "no age given", "NL": "Jongere (16+)", "SST": "no age given"}, "detail": {"AAP": "When teens feel judged, they shut down; when they feel heard, they often open up.", "RCN": "A lecture could encourage your teen to rebel."}},
  {"id": "T11", "section": "talking", "text": "Help your teen think through the risks and find their own reasons not to use.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "HSE": ["hse-talking-about-alcohol-drugs", "hse-vaping-young-people"], "NL": ["nji-jongere-risicogedrag", "nji-opvoeding-middelenmisbruik"], "HPB": ["hpb-teen-drug-abuse", "hpb-smoking-alcohol-drugs-teens"]}, "range": {"NHS": "no age given", "NL": "no age given", "HPB": "no age given"}},
  {"id": "T13", "section": "talking", "text": "Tell your teen that not everyone their age drinks or uses drugs, even if it seems that way.", "says": {"HSE": ["hse-talking-about-alcohol-drugs"], "AAP": ["aap-underage-drinking-talk"]}, "detail": {"HSE": "Most people their age aren't taking drugs."}},
  {"id": "T14", "section": "talking", "text": "Help your teen plan ways to say no to alcohol or drugs without losing face with friends.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-talk-teen-drugs-alcohol", "aap-teen-parties"], "RCN": ["rcn-alcohol-underage-drinking", "rcn-risky-behaviour", "rcn-going-out-independently-teens", "rcn-peer-influence"], "NL": ["nji-jongere-risicogedrag"], "SST": ["sst-tf-aftaler-om-alkohol", "sst-tf-indflydelse-alkoholvaner"], "HPB": ["hpb-teen-vaping-smoking", "hpb-teen-drug-abuse"], "UNICEF": ["unicef-teens-risky-behaviour"], "KH": ["kidshealth-teens-talk-about-drugs", "kidshealth-vaping-young-people"]}, "range": {"HSE": "no age given", "NL": "Jongere (16+)", "SST": "no age given", "HPB": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "Ask how they might respond if someone at a party offers them a drink.", "RCN": "For example, 'Thanks but I've got a game tomorrow' or 'No thanks, I don't drink'."}},
  {"id": "T17a", "section": "talking", "text": "Let your teen know they can always come to you about alcohol or drugs.", "says": {"HSE": ["hse-if-child-uses-alcohol-drugs"], "AAP": ["aap-talk-teen-drugs-alcohol", "aap-underage-drinking-talk"], "NL": ["nji-opvoeding-middelenmisbruik"], "SST": ["sst-tf-indflydelse-alkoholvaner"], "KH": ["kidshealth-teens-talk-about-drugs"]}, "range": {"HSE": "no age given", "NL": "no age given", "SST": "no age given"}, "detail": {"KH": "Including if someone is pressuring them to take drugs or alcohol."}},
  {"id": "T17b", "section": "talking", "text": "If your teen tells you they've tried something, stay calm and don't punish them for being honest.", "says": {"AAP": ["aap-underage-drinking-talk"], "CPS": ["cps-vaping"], "SST": ["sst-tf-relation-overvaagning"], "HPB": ["hpb-smoking-alcohol-drugs-teens"], "KH": ["kidshealth-teens-talk-about-drugs"]}, "range": {"CPS": "no age given", "SST": "no age given", "HPB": "no age given"}, "detail": {"AAP": "Try not to overreact, even if they got very drunk.", "CPS": "Thank your teen for being honest with you."}},
  {"id": "R1", "section": "rules", "text": "Be clear with your teen about what you expect on alcohol, smoking, vaping and drugs.", "says": {"HSE": ["hse-talking-about-alcohol-drugs", "hse-preventing-alcohol-drug-use", "hse-vaping-young-people"], "AAP": ["aap-talk-teen-drugs-alcohol", "aap-teen-parties"], "RCN": ["rcn-alcohol-underage-drinking"], "NL": ["nji-opvoeding-middelenmisbruik"], "SST": ["sst-tf-aftaler-om-alkohol", "sst-nikotin-til-foraeldre"], "HPB": ["hpb-teen-drug-abuse"], "KH": ["kidshealth-parenting-teens-introduction"]}, "range": {"NL": "no age given", "SST": "no age given", "HPB": "no age given"}, "detail": {"HSE": "Tell them you don't want them to drink before 18 or take drugs, and explain why.", "AAP": "Make a clear recommendation that you don't want your teen to use.", "SST": "Mixed signals can come across as acceptance."}},
  {"id": "R2", "section": "rules", "text": "Set clear family rules about alcohol, smoking, vaping and drugs.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-talk-teen-drugs-alcohol", "aap-underage-drinking-talk"], "NL": ["nji-opvoeding-middelenmisbruik", "nji-middelengebruik-vragen-ouders"], "SST": ["sst-tf-aftaler-om-alkohol", "sst-tf-aftaler-stoffer", "sst-nikotin-til-foraeldre"], "HPB": ["hpb-teen-drug-abuse"], "KH": ["kidshealth-parenting-teens-boundaries"]}, "range": {"HSE": "no age given", "NL": "no age given", "SST": "no age given", "HPB": "no age given"}, "detail": {"HSE": "Rules show your teen that you care and want to protect them.", "AAP": "Be ready for pushback."}},
  {"id": "R3", "section": "rules", "text": "Work out the rules together with your teen: they're more likely to stick to them.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "RCN": ["rcn-risky-behaviour"], "NL": ["nji-jongere-risicogedrag"], "SST": ["sst-tf-aftaler-om-alkohol"], "KH": ["kidshealth-parenting-teens-parties"]}, "range": {"HSE": "no age given", "NL": "Jongere (16+)", "SST": "no age given"}, "detail": {"SST": "Involve your teen when you make agreements about alcohol."}},
  {"id": "R4", "section": "rules", "text": "Agree what will happen if your teen breaks the rules, and follow through.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "RCN": ["rcn-risky-behaviour"], "NL": ["nji-opvoeding-middelenmisbruik"], "SST": ["sst-tf-indflydelse-alkoholvaner"], "KH": ["kidshealth-parenting-teens-parties", "kidshealth-parenting-teens-when-things-go-wrong"]}, "range": {"HSE": "no age given", "NL": "no age given", "SST": "no age given"}, "detail": {"HSE": "For example, if they buy alcohol, they don't get pocket money for a time."}},
  {"id": "R10", "section": "rules", "text": "Help your teen put off drinking, smoking, vaping or using drugs for as long as possible.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-talk-teen-drugs-alcohol"], "SST": ["sst-tf-indflydelse-alkoholvaner", "sst-tf-aftaler-stoffer"], "KH": ["kidshealth-teens-alcohol-guidelines", "kidshealth-parenting-teens-teenage-brain"]}, "range": {"HSE": "no age given", "SST": "no age given"}, "detail": {"SST": "Teenagers start drinking later if their parents set an age for when they may start."}},
  {"id": "R9", "section": "rules", "text": "Don't give alcohol to your teen.", "says": {"HSE": ["hse-talking-about-alcohol-drugs", "hse-preventing-alcohol-drug-use"], "RCN": ["rcn-alcohol-underage-drinking"], "SST": ["sst-tf-indflydelse-alkoholvaner"], "KH": ["kidshealth-teens-alcohol-young-people", "kidshealth-teens-alcohol-guidelines", "kidshealth-parenting-teens-parties"]}, "range": {"SST": "no age given"}, "detail": {"HSE": "Not even small tastes at home.", "RCN": "Or to their friends."}, "note": "KidsHealth NZ also says that if 15 to 17-year-olds do drink, they should be supervised, drink rarely and have no more than 2 standard drinks."},
  {"id": "R9b", "section": "rules", "text": "Letting your teen drink at home doesn't teach them to drink safely.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-teen-parties"], "RCN": ["rcn-alcohol-underage-drinking"], "SST": ["sst-tf-indflydelse-alkoholvaner"]}, "range": {"HSE": "no age given", "SST": "no age given"}, "detail": {"HSE": "Young people who get alcohol from their parents are more likely to start drinking earlier or binge drink.", "AAP": "Parents can't keep teens safe once they're impaired.", "SST": "Young people who have 'learnt to drink at home' drink more than others."}},
  {"id": "R11", "section": "rules", "text": "Be a good role model in how you use alcohol, tobacco, vapes and other drugs.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-underage-drinking-talk"], "CPS": ["cps-vaping"], "RCN": ["rcn-alcohol-underage-drinking", "rcn-teen-drug-use", "rcn-vaping-teens", "rcn-risky-behaviour"], "NL": ["nji-jongere-risicogedrag", "nji-opvoeding-middelenmisbruik"], "SST": ["sst-tf-indflydelse-alkoholvaner"], "AEP": ["aep-prevenir-alcohol-adolescentes", "aep-se-droga-mi-hijo"], "1177": ["1177-vitt-snus-och-vejp"], "HPB": ["hpb-teen-vaping-smoking", "hpb-smoking-alcohol-drugs-teens"], "UNICEF": ["unicef-teens-risky-behaviour"], "KH": ["kidshealth-parenting-teens-role-model"]}, "range": {"NHS": "no age given", "HSE": "no age given", "CPS": "no age given", "NL": "no age given", "SST": "no age given", "AEP": "no age given", "1177": "no age given", "HPB": "no age given", "UNICEF": "no age given"}, "detail": {"RCN": "For example, don't vape or smoke yourself.", "NL": "What you do matters more than anything you explain or forbid.", "1177": "Adults who don't use nicotine themselves lower the risk that young people start."}},
  {"id": "R12", "section": "rules", "text": "Think about how you talk about alcohol in front of your teen.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "RCN": ["rcn-alcohol-underage-drinking"], "SST": ["sst-tf-indflydelse-alkoholvaner"], "KH": ["kidshealth-parenting-teens-role-model"]}, "range": {"HSE": "no age given", "SST": "no age given"}, "detail": {"HSE": "For example, avoid saying 'I'm so stressed, I need a drink'."}},
  {"id": "R15", "section": "rules", "text": "Keep alcohol and medicines locked away or out of reach.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-teen-parties"], "SST": ["sst-nikotin-til-foraeldre"], "KH": ["kidshealth-teens-talk-about-drugs"]}, "safety": true, "range": {"HSE": "no age given", "SST": "no age given"}, "detail": {"SST": "Put away nicotine products, too."}},
  {"id": "R7", "section": "rules", "text": "Talk with the parents of your teen's friends, and agree shared rules if you can.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-teen-parties", "aap-teen-curfews"], "SST": ["sst-tf-relation-overvaagning", "sst-10-gode-raad-alkohol", "sst-nikotin-til-foraeldre"], "KH": ["kidshealth-teens-alcohol-young-people", "kidshealth-teens-talk-about-drugs"]}, "range": {"HSE": "no age given", "SST": "no age given"}, "detail": {"HSE": "It's easier to say no when all the adults say no."}},
  {"id": "R17", "section": "rules", "text": "Get to know your teen's friends, and make them welcome in your home.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-teen-parties"], "RCN": ["rcn-risky-behaviour"], "SST": ["sst-tf-relation-overvaagning"], "AEP": ["aep-prevenir-alcohol-adolescentes"], "HPB": ["hpb-teen-vaping-smoking"]}, "range": {"HSE": "no age given", "SST": "no age given", "AEP": "no age given", "HPB": "no age given"}},
  {"id": "P1", "section": "parties", "text": "Before a party, find out whether adults will be supervising and whether there will be alcohol.", "says": {"AAP": ["aap-teen-parties"], "RCN": ["rcn-privacy-trust-teen-years"], "KH": ["kidshealth-parenting-teens-parties"]}, "detail": {"AAP": "Call the host's parents to check that a parent will be home and supervising the whole time.", "KH": "If there will be alcohol, ask how it will be provided and monitored."}},
  {"id": "P3", "section": "parties", "text": "Agree a time for your teen to be home.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-teen-curfews"], "SST": ["sst-tf-indflydelse-alkoholvaner"], "AEP": ["aep-prevenir-alcohol-adolescentes"], "KH": ["kidshealth-parenting-teens-parties"]}, "range": {"HSE": "no age given", "SST": "no age given", "AEP": "no age given"}, "detail": {"AAP": "A set time also gives your teen a simple excuse to leave if they feel uncomfortable."}},
  {"id": "P5", "section": "parties", "text": "Tell your teen they can always call you for help or a lift, even if they've broken a rule.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-talk-teen-drugs-alcohol", "aap-underage-drinking-talk", "aap-teen-parties"], "RCN": ["rcn-risky-behaviour"], "SST": ["sst-tf-indflydelse-alkoholvaner"], "UNICEF": ["unicef-teens-risky-behaviour"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "range": {"HSE": "no age given", "SST": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "No questions asked.", "RCN": "And you won't be angry."}},
  {"id": "P7", "section": "parties", "text": "Make sure your teen never drives after drinking or using drugs, or gets into a car with a driver who has.", "says": {"AAP": ["aap-talk-teen-drugs-alcohol", "aap-teen-parties"], "CPS": ["cps-cannabis"], "RCN": ["rcn-alcohol-underage-drinking", "rcn-going-out-independently-teens"], "KH": ["kidshealth-teens-alcohol-young-people"]}, "safety": true, "range": {"CPS": "no age given"}},
  {"id": "P8", "section": "parties", "text": "If your teen might drink anyway, talk with them about how to stay safer.", "says": {"HSE": ["hse-talking-about-alcohol-drugs", "hse-preventing-alcohol-drug-use"], "RCN": ["rcn-alcohol-underage-drinking"], "KH": ["kidshealth-parenting-teens-parties"]}, "safety": true, "detail": {"HSE": "Stay with friends they trust and look out for each other, and don't mix alcohol with drugs or medicines.", "RCN": "For example, have a friend who isn't drinking, and don't mix alcohol with other drugs.", "KH": "Go with a friend and look out for each other."}},
  {"id": "P9", "section": "parties", "text": "If you host a party for your teen, decide the rules on alcohol and drugs beforehand.", "says": {"AAP": ["aap-teen-parties"], "RCN": ["rcn-teenage-party"], "KH": ["kidshealth-parenting-teens-parties"]}, "detail": {"AAP": "Discuss them with your teen before the party."}},
  {"id": "P13", "section": "parties", "text": "It's fine to say no to alcohol at a party your teen hosts.", "says": {"AAP": ["aap-teen-parties"], "RCN": ["rcn-teenage-party"], "KH": ["kidshealth-parenting-teens-parties"]}, "note": "If alcohol is allowed, Raising Children Network and KidsHealth NZ say to keep it under your control and serve it yourself."},
  {"id": "P11", "section": "parties", "text": "If you host, you're responsible for the young people at the party, so check the law on alcohol and under-18s.", "says": {"AAP": ["aap-teen-parties"], "RCN": ["rcn-teenage-party"], "KH": ["kidshealth-parenting-teens-parties"]}, "detail": {"AAP": "Parents are legally responsible for anything that happens to a minor served alcohol or drugs in their home."}},
  {"id": "W0", "section": "worried", "text": "Regularly getting drunk or high can be a sign of a problem.", "says": {"HSE": ["hse-if-child-uses-alcohol-drugs"], "RCN": ["rcn-teen-drug-use", "rcn-risky-behaviour"], "NL": ["nji-middelengebruik-vragen-ouders"], "UNICEF": ["unicef-teens-risky-behaviour"]}, "range": {"HSE": "no age given", "NL": "no age given", "UNICEF": "no age given"}, "detail": {"RCN": "Or if your teen feels they can't have a good time without alcohol or drugs."}},
  {"id": "W1", "section": "worried", "text": "Changes in your teen's mood, friends, interests, sleep or schoolwork can be signs of alcohol or drug use.", "says": {"HSE": ["hse-if-child-uses-alcohol-drugs"], "AAP": ["aap-talk-teen-drugs-alcohol"], "CPS": ["cps-cannabis"], "RCN": ["rcn-teen-drug-use"], "AEP": ["aep-se-droga-mi-hijo"]}, "range": {"HSE": "no age given", "CPS": "no age given", "AEP": "no age given"}},
  {"id": "W2", "section": "worried", "text": "These changes are also common in teenagers, so try not to jump to conclusions.", "says": {"HSE": ["hse-if-child-uses-alcohol-drugs"], "AAP": ["aap-talk-teen-drugs-alcohol"], "RCN": ["rcn-teen-drug-use"]}, "range": {"HSE": "no age given"}},
  {"id": "W4", "section": "worried", "text": "Vaping can be hard to spot: vapes can look like pens, USB sticks or other everyday things.", "says": {"HSE": ["hse-vaping-young-people"], "AAP": ["aap-e-cigarettes-vaping"], "CPS": ["cps-vaping"], "RCN": ["rcn-vaping-teens"], "KH": ["kidshealth-vaping-young-people"]}, "range": {"HSE": "no age given", "CPS": "no age given"}},
  {"id": "W5", "section": "worried", "text": "If you think your teen is using alcohol, vapes or drugs, don't ignore it: talk with them.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "HSE": ["hse-if-child-uses-alcohol-drugs", "hse-vaping-young-people"], "CPS": ["cps-cannabis"], "RCN": ["rcn-teen-drug-use", "rcn-vaping-teens"]}, "range": {"NHS": "no age given", "HSE": "no age given", "CPS": "no age given"}, "detail": {"NHS": "Be gentle but direct, and let them know you'll help them."}},
  {"id": "W7", "section": "worried", "text": "Talk when your teen is sober and you're both calm, not in the moment.", "says": {"HSE": ["hse-if-child-uses-alcohol-drugs", "hse-vaping-young-people"], "AAP": ["aap-underage-drinking-talk"], "RCN": ["rcn-teen-drug-use"], "KH": ["kidshealth-parenting-teens-parties", "kidshealth-parenting-teens-when-things-go-wrong"]}, "range": {"HSE": "no age given"}, "detail": {"KH": "Don't try to reason with a drunk teenager: wait until the morning."}},
  {"id": "W8", "section": "worried", "text": "Stay calm, and try not to accuse, blame or lecture.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "HSE": ["hse-if-child-uses-alcohol-drugs"], "RCN": ["rcn-teen-drug-use"], "HPB": ["hpb-teen-vaping-smoking", "hpb-smoking-alcohol-drugs-teens"]}, "range": {"NHS": "no age given", "HSE": "no age given", "HPB": "no age given"}, "detail": {"RCN": "It might make your teen shut down and lead to conflict."}},
  {"id": "W10", "section": "worried", "text": "Try to find out why your teen is using.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "HSE": ["hse-if-child-uses-alcohol-drugs"], "CPS": ["cps-cannabis"], "RCN": ["rcn-vaping-teens"], "HPB": ["hpb-teen-vaping-smoking", "hpb-smoking-alcohol-drugs-teens"], "KH": ["kidshealth-vaping-young-people"]}, "range": {"NHS": "no age given", "HSE": "no age given", "CPS": "no age given", "HPB": "no age given"}, "detail": {"KH": "Then help them think of other ways to meet that need."}},
  {"id": "W14", "section": "worried", "text": "Offer to help your teen stop or cut down.", "says": {"HSE": ["hse-vaping-young-people"], "RCN": ["rcn-vaping-teens"], "HPB": ["hpb-smoking-alcohol-drugs-teens"], "KH": ["kidshealth-vaping-young-people"]}, "range": {"HSE": "no age given", "HPB": "no age given"}, "detail": {"HPB": "Help them make a plan to quit, and support them along the way."}},
  {"id": "W16", "section": "worried", "text": "Look again at your family rules and the freedom your teen has.", "says": {"HSE": ["hse-if-child-uses-alcohol-drugs"], "AAP": ["aap-teen-curfews"], "RCN": ["rcn-teen-drug-use", "rcn-vaping-teens"], "KH": ["kidshealth-parenting-teens-when-things-go-wrong"]}, "range": {"HSE": "no age given"}, "detail": {"HSE": "If they show they can't behave safely."}},
  {"id": "W17a", "section": "worried", "text": "If your teen is unconscious or you can't wake them after drinking or taking drugs, call an ambulance.", "says": {"HSE": ["hse-if-child-uses-alcohol-drugs"], "RCN": ["rcn-teenage-party"], "KH": ["kidshealth-teens-alcohol-young-people", "kidshealth-parenting-teens-when-things-go-wrong"]}, "safety": true, "range": {"HSE": "no age given"}, "note": "The bodies' own pages list other emergency signs and what to do while you wait."},
  {"id": "W17b", "section": "worried", "text": "Don't leave a very drunk teen alone or assume they can sleep it off.", "says": {"HSE": ["hse-if-child-uses-alcohol-drugs"], "RCN": ["rcn-teenage-party"], "KH": ["kidshealth-parenting-teens-when-things-go-wrong"]}, "safety": true, "range": {"HSE": "no age given"}, "detail": {"HSE": "Alcohol levels in the blood can keep rising after someone stops drinking."}},
  {"id": "H1", "section": "help", "text": "If you're worried about your teen's drinking, vaping or drug use, talk to your doctor or another health professional.", "says": {"HSE": ["hse-if-child-uses-alcohol-drugs"], "AAP": ["aap-talk-teen-drugs-alcohol", "aap-underage-drinking-talk", "aap-e-cigarettes-vaping"], "CPS": ["cps-vaping", "cps-cannabis", "cps-inhalant-abuse"], "RCN": ["rcn-alcohol-underage-drinking", "rcn-teen-drug-use", "rcn-vaping-teens"], "UNICEF": ["unicef-teens-risky-behaviour"], "KH": ["kidshealth-vaping-young-people", "kidshealth-parenting-teens-when-things-go-wrong"]}, "range": {"HSE": "no age given", "CPS": "no age given", "UNICEF": "no age given"}},
  {"id": "H2", "section": "help", "text": "Alcohol and drug helplines and services can give advice to you and your teen.", "says": {"HSE": ["hse-if-child-uses-alcohol-drugs"], "RCN": ["rcn-teen-drug-use"], "NL": ["nji-middelengebruik-vragen-ouders"], "HPB": ["hpb-teen-drug-abuse"], "KH": ["kidshealth-teens-talk-about-drugs", "kidshealth-parenting-teens-when-things-go-wrong"]}, "range": {"HSE": "no age given", "NL": "no age given", "HPB": "no age given"}},
  {"id": "H4", "section": "help", "text": "Quit services can help your teen stop vaping or smoking.", "says": {"HSE": ["hse-vaping-young-people"], "CPS": ["cps-smoking-child-or-teen"], "RCN": ["rcn-vaping-teens"], "SST": ["sst-nikotin-til-foraeldre"], "HPB": ["hpb-teen-vaping-smoking"], "KH": ["kidshealth-vaping-young-people"]}, "range": {"HSE": "no age given", "CPS": "no age given", "SST": "no age given", "HPB": "no age given"}},
  {"id": "H6", "section": "help", "text": "Your teen's school counsellor or teachers can also help.", "says": {"RCN": ["rcn-teen-drug-use", "rcn-risky-behaviour"], "KH": ["kidshealth-vaping-young-people"]}},
  {"id": "H3", "section": "help", "text": "Get support for yourself and your family, too.", "says": {"HSE": ["hse-if-child-uses-alcohol-drugs"], "RCN": ["rcn-teen-drug-use"], "NL": ["nji-middelengebruik-vragen-ouders"], "KH": ["kidshealth-teens-talk-about-drugs"]}, "range": {"HSE": "no age given", "NL": "no age given"}, "detail": {"RCN": "Support for the whole family can be just as important as help for your teen."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Alcohol, smoking, vaping and drugs at this age", intro: "What bodies say about alcohol, smoking, vaping and drugs between the 13th and 18th birthdays, and why it matters at this age. Many bodies' pages give no age range; where a body's page is for part of 13 to 17 years, its age range is shown beside its name." },
  { id: "talking", theme: "substances", title: "Talking with your teen" },
  { id: "rules", theme: "substances", title: "Family rules and your own example" },
  { id: "parties", theme: "substances", title: "Parties and going out", intro: "What bodies advise on alcohol and drugs when your teen goes to a party or you host one. Knowing where your teen is, getting home safely and party supervision are in the safety topic." },
  { id: "worried", theme: "substances", title: "If you're worried or your teen is using" },
  { id: "help", theme: "help", title: "Alcohol, smoking, vaping and drugs" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 13–17 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "substances", title: "Alcohol, smoking, vaping and drugs", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [156, 216];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N1": {"HSE": [null], "RCN": [[144, 216]], "NL": [null], "HPB": [null], "KH": [[156, 228]]},
  "N7": {"AAP": [[144, 216]], "CPS": [null], "RCN": [[144, 216]], "NL": [[192, 264]], "AEP": [null], "HPB": [null]},
  "N8": {"AAP": [[144, 216]], "CPS": [null], "RCN": [[144, 216]], "AEP": [null], "HPB": [null]},
  "N2": {"HSE": [null], "RCN": [[144, 216]], "NL": [null], "SST": [null], "KH": [[156, 228]]},
  "N3": {"HSE": [null], "AAP": [[144, 216]], "CPS": [null], "RCN": [[144, 216]], "SST": [null], "AEP": [null], "KH": [[156, 228]]},
  "N6": {"HSE": [null], "AAP": [[144, 216]], "RCN": [[144, 216]], "SST": [null], "KH": [[156, 228]]},
  "N13": {"HSE": [null], "AAP": [[144, 216]], "CPS": [null], "RCN": [[144, 216]], "SST": [null], "AEP": [null]},
  "N4": {"NHS": [null], "HSE": [null], "AAP": [[144, 216]], "CPS": [null], "RCN": [[144, 216]], "AEP": [null], "KH": [[120, 228]]},
  "N5": {"NHS": [null], "HSE": [null], "AAP": [[144, 216]], "CPS": [null], "RCN": [[144, 216]], "SST": [null], "AEP": [null], "1177": [null], "KH": [[120, 228]]},
  "N10": {"AAP": [[144, 216]], "RCN": [[144, 216]], "NL": [null], "SST": [null], "KH": [[156, 228]]},
  "C1": {"HSE": [null], "AAP": [[144, 216]], "RCN": [[132, 216], [144, 216]], "SST": [null], "AEP": [null]},
  "T2": {"AAP": [[144, 216]], "CPS": [null], "HPB": [null], "KH": [[156, 228]]},
  "T1": {"HSE": [null], "AAP": [[144, 216]], "CPS": [null], "NL": [null], "SST": [null], "HPB": [null], "KH": [[156, 228]]},
  "T3": {"HSE": [null], "AAP": [[144, 216]], "CPS": [null], "RCN": [[144, 216]], "AEP": [null], "HPB": [null], "KH": [[156, 228]]},
  "T9": {"AAP": [[144, 216]], "CPS": [null], "RCN": [[144, 216]], "SST": [null], "HPB": [null], "KH": [[156, 228]]},
  "T8": {"NHS": [null], "HSE": [[144, 216]], "CPS": [null], "RCN": [[144, 216]], "NL": [null], "SST": [null], "1177": [null], "HPB": [null], "KH": [[156, 228]]},
  "T5": {"HSE": [[144, 216]], "AAP": [[144, 216]], "CPS": [null], "RCN": [[144, 216]], "NL": [[192, 264]], "SST": [null], "HPB": [null]},
  "T6": {"NHS": [null], "AAP": [[144, 216]], "CPS": [null], "RCN": [[132, 216], [144, 216]], "NL": [[192, 264]], "SST": [null]},
  "T11": {"NHS": [null], "HSE": [[144, 216]], "NL": [[192, 264], null], "HPB": [null]},
  "T13": {"HSE": [[144, 216]], "AAP": [[144, 216]]},
  "T14": {"HSE": [null], "AAP": [[144, 216]], "RCN": [[108, 216], [132, 216], [144, 216]], "NL": [[192, 264]], "SST": [null], "HPB": [null], "UNICEF": [null], "KH": [[120, 228], [156, 228]]},
  "T17a": {"HSE": [null], "AAP": [[144, 216]], "NL": [null], "SST": [null], "KH": [[156, 228]]},
  "T17b": {"AAP": [[144, 216]], "CPS": [null], "SST": [null], "HPB": [null], "KH": [[156, 228]]},
  "R1": {"HSE": [[144, 216], null], "AAP": [[144, 216]], "RCN": [[144, 216]], "NL": [null], "SST": [null], "HPB": [null], "KH": [[156, 228]]},
  "R2": {"HSE": [null], "AAP": [[144, 216]], "NL": [null], "SST": [null], "HPB": [null], "KH": [[156, 228]]},
  "R3": {"HSE": [null], "RCN": [[132, 216]], "NL": [[192, 264]], "SST": [null], "KH": [[156, 228]]},
  "R4": {"HSE": [null], "RCN": [[132, 216]], "NL": [null], "SST": [null], "KH": [[156, 228]]},
  "R10": {"HSE": [null], "AAP": [[144, 216]], "SST": [null], "KH": [[156, 228]]},
  "R9": {"HSE": [[144, 216], null], "RCN": [[144, 216]], "SST": [null], "KH": [[156, 228]]},
  "R9b": {"HSE": [null], "AAP": [[144, 216]], "RCN": [[144, 216]], "SST": [null]},
  "R11": {"NHS": [null], "HSE": [null], "AAP": [[144, 216]], "CPS": [null], "RCN": [[132, 216], [144, 216]], "NL": [[192, 264], null], "SST": [null], "AEP": [null], "1177": [null], "HPB": [null], "UNICEF": [null], "KH": [[156, 228]]},
  "R12": {"HSE": [null], "RCN": [[144, 216]], "SST": [null], "KH": [[156, 228]]},
  "R15": {"HSE": [null], "AAP": [[144, 216]], "SST": [null], "KH": [[156, 228]]},
  "R7": {"HSE": [null], "AAP": [[144, 216]], "SST": [null], "KH": [[156, 228]]},
  "R17": {"HSE": [null], "AAP": [[144, 216]], "RCN": [[132, 216]], "SST": [null], "AEP": [null], "HPB": [null]},
  "P1": {"AAP": [[144, 216]], "RCN": [[108, 216]], "KH": [[156, 228]]},
  "P3": {"HSE": [null], "AAP": [[144, 216]], "SST": [null], "AEP": [null], "KH": [[156, 228]]},
  "P5": {"HSE": [null], "AAP": [[144, 216]], "RCN": [[132, 216]], "SST": [null], "UNICEF": [null], "KH": [[156, 228]]},
  "P7": {"AAP": [[144, 216]], "CPS": [null], "RCN": [[144, 216]], "KH": [[156, 228]]},
  "P8": {"HSE": [[144, 216], null], "RCN": [[144, 216]], "KH": [[156, 228]]},
  "P9": {"AAP": [[144, 216]], "RCN": [[144, 216]], "KH": [[156, 228]]},
  "P13": {"AAP": [[144, 216]], "RCN": [[144, 216]], "KH": [[156, 228]]},
  "P11": {"AAP": [[144, 216]], "RCN": [[144, 216]], "KH": [[156, 228]]},
  "W0": {"HSE": [null], "RCN": [[132, 216], [144, 216]], "NL": [null], "UNICEF": [null]},
  "W1": {"HSE": [null], "AAP": [[144, 216]], "CPS": [null], "RCN": [[144, 216]], "AEP": [null]},
  "W2": {"HSE": [null], "AAP": [[144, 216]], "RCN": [[144, 216]]},
  "W4": {"HSE": [null], "AAP": [[144, 216]], "CPS": [null], "RCN": [[144, 216]], "KH": [[120, 228]]},
  "W5": {"NHS": [null], "HSE": [null], "CPS": [null], "RCN": [[144, 216]]},
  "W7": {"HSE": [null], "AAP": [[144, 216]], "RCN": [[144, 216]], "KH": [[156, 228]]},
  "W8": {"NHS": [null], "HSE": [null], "RCN": [[144, 216]], "HPB": [null]},
  "W10": {"NHS": [null], "HSE": [null], "CPS": [null], "RCN": [[144, 216]], "HPB": [null], "KH": [[120, 228]]},
  "W14": {"HSE": [null], "RCN": [[144, 216]], "HPB": [null], "KH": [[120, 228]]},
  "W16": {"HSE": [null], "AAP": [[144, 216]], "RCN": [[144, 216]], "KH": [[156, 228]]},
  "W17a": {"HSE": [null], "RCN": [[144, 216]], "KH": [[156, 228]]},
  "W17b": {"HSE": [null], "RCN": [[144, 216]], "KH": [[156, 228]]},
  "H1": {"HSE": [null], "AAP": [[144, 216]], "CPS": [null], "RCN": [[144, 216]], "UNICEF": [null], "KH": [[120, 228], [156, 228]]},
  "H2": {"HSE": [null], "RCN": [[144, 216]], "NL": [null], "HPB": [null], "KH": [[156, 228]]},
  "H4": {"HSE": [null], "CPS": [null], "RCN": [[144, 216]], "SST": [null], "HPB": [null], "KH": [[120, 228]]},
  "H6": {"RCN": [[132, 216], [144, 216]], "KH": [[120, 228]]},
  "H3": {"HSE": [null], "RCN": [[144, 216]], "NL": [null], "KH": [[156, 228]]},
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
  { ref: "cps-inhalant-abuse", body: "CPS", flag: "last updated: November 2017: older than 10 years" },
  { ref: "nhs-young-people-vaping", body: "NHS", flag: "no date shown" },
  { ref: "1177-vitt-snus-och-vejp", body: "1177", flag: "no date shown" },
  { ref: "nji-jongere-risicogedrag", body: "NL", flag: "no date shown" },
  { ref: "nji-opvoeding-middelenmisbruik", body: "NL", flag: "no date shown" },
  { ref: "nji-middelengebruik-vragen-ouders", body: "NL", flag: "no date shown" },
  { ref: "sst-unge-og-alkohol", body: "SST", flag: "no date shown" },
  { ref: "sst-nikotin-til-foraeldre", body: "SST", flag: "no date shown" },
  { ref: "aep-prevenir-alcohol-adolescentes", body: "AEP", flag: "no date shown" },
  { ref: "aep-se-droga-mi-hijo", body: "AEP", flag: "no date shown" },
  { ref: "aep-es-vapeo-seguro", body: "AEP", flag: "no date shown" },
  { ref: "unicef-teens-risky-behaviour", body: "UNICEF", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 19 Dec 2026; ledgers: project files parenting/13-18y/saved-A.tsv to saved-D.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [
  { id: "rcn-alcohol-underage-drinking", file: "rcn_alcohol-underage-drinking.html" },
  { id: "rcn-teen-drug-use", file: "rcn_teen-drug-use.html" },
  { id: "rcn-vaping-teens", file: "rcn_vaping-teens.html" },
  { id: "rcn-teenage-party", file: "rcn_teenage-party.html" },
  { id: "rcn-risky-behaviour", file: "rcn_risky-behaviour.html" },
  { id: "rcn-going-out-independently-teens", file: "rcn_going-out-independently-teens.html" },
  { id: "rcn-peer-influence", file: "rcn_peer-influence.html" },
  { id: "rcn-privacy-trust-teen-years", file: "rcn_privacy-trust-teen-years.html" },
  { id: "aap-talk-teen-drugs-alcohol", file: "aap_talk-teen-drugs-alcohol.html" },
  { id: "aap-underage-drinking-talk", file: "aap_underage-drinking-talk.html" },
  { id: "aap-e-cigarettes-vaping", file: "aap_e-cigarettes-vaping.html" },
  { id: "aap-teen-parties", file: "aap_teen-parties.html" },
  { id: "aap-teen-curfews", file: "aap_teen-curfews.html" },
  { id: "cps-vaping", file: "cps_vaping.html" },
  { id: "cps-smoking-child-or-teen", file: "cps_smoking-child-or-teen.html" },
  { id: "cps-cannabis", file: "cps_cannabis.html" },
  { id: "cps-inhalant-abuse", file: "cps_inhalant-abuse.html" },
  { id: "hse-talking-about-alcohol-drugs", file: "hse_talking-about-alcohol-drugs.html" },
  { id: "hse-preventing-alcohol-drug-use", file: "hse_preventing-alcohol-drug-use.html" },
  { id: "hse-if-child-uses-alcohol-drugs", file: "hse_if-child-uses-alcohol-drugs.html" },
  { id: "hse-vaping-young-people", file: "hse_vaping-young-people.html" },
  { id: "nhs-talk-to-your-teenager", file: "nhs_talk-to-your-teenager.html" },
  { id: "nhs-young-people-vaping", file: "nhs_young-people-vaping.html" },
  { id: "1177-vitt-snus-och-vejp", file: "1177_vitt-snus-och-vejp.html" },
  { id: "nji-jongere-risicogedrag", file: "nji_jongere-risicogedrag.html" },
  { id: "nji-opvoeding-middelenmisbruik", file: "nji_opvoeding-middelenmisbruik.html" },
  { id: "nji-middelengebruik-vragen-ouders", file: "nji_middelengebruik-vragen-ouders.html" },
  { id: "sst-tf-aftaler-om-alkohol", file: "sst_tf-aftaler-om-alkohol.html" },
  { id: "sst-tf-indflydelse-alkoholvaner", file: "sst_tf-indflydelse-alkoholvaner.html" },
  { id: "sst-tf-aftaler-stoffer", file: "sst_tf-aftaler-stoffer.html" },
  { id: "sst-tf-relation-overvaagning", file: "sst_tf-relation-overvaagning.html" },
  { id: "sst-tf-hjernen-alkohol", file: "sst_tf-hjernen-alkohol.html" },
  { id: "sst-unge-og-alkohol", file: "sst_unge-og-alkohol.html" },
  { id: "sst-10-gode-raad-alkohol", file: "sst_10-gode-raad-alkohol.html" },
  { id: "sst-nikotin-til-foraeldre", file: "sst_nikotin-til-foraeldre.html" },
  { id: "aep-prevenir-alcohol-adolescentes", file: "aep_prevenir-alcohol-adolescentes.html" },
  { id: "aep-se-droga-mi-hijo", file: "aep_se-droga-mi-hijo.html" },
  { id: "aep-es-vapeo-seguro", file: "aep_es-vapeo-seguro.html" },
  { id: "hpb-teen-vaping-smoking", file: "hpb_teen-vaping-smoking.html" },
  { id: "hpb-teen-drug-abuse", file: "hpb_teen-drug-abuse.html" },
  { id: "hpb-smoking-alcohol-drugs-teens", file: "hpb_smoking-alcohol-drugs-teens.html" },
  { id: "kidshealth-teens-alcohol-young-people", file: "kidshealth_teens-alcohol-young-people.html" },
  { id: "kidshealth-teens-alcohol-guidelines", file: "kidshealth_teens-alcohol-guidelines.html" },
  { id: "kidshealth-teens-alcohol-facts", file: "kidshealth_teens-alcohol-facts.html" },
  { id: "kidshealth-teens-talk-about-drugs", file: "kidshealth_teens-talk-about-drugs.html" },
  { id: "kidshealth-parenting-teens-parties", file: "kidshealth_parenting-teens-parties.html" },
  { id: "kidshealth-parenting-teens-teenage-brain", file: "kidshealth_parenting-teens-teenage-brain.html" },
  { id: "kidshealth-vaping-young-people", file: "kidshealth_vaping-young-people.html" },
  { id: "kidshealth-parenting-teens-role-model", file: "kidshealth_parenting-teens-role-model.html" },
  { id: "kidshealth-parenting-teens-when-things-go-wrong", file: "kidshealth_parenting-teens-when-things-go-wrong.html" },
  { id: "kidshealth-parenting-teens-introduction", file: "kidshealth_parenting-teens-introduction.html" },
  { id: "kidshealth-parenting-teens-boundaries", file: "kidshealth_parenting-teens-boundaries.html" },
  { id: "unicef-teens-risky-behaviour", file: "unicef_teens-risky-behaviour.html" },
];
