// Behaviour, feelings and family life, 13–17 years (13th to 18th birthday): what public health and professional bodies
// advise parents.
// First pass, 19 Dec 2026, by Claude (Opus 5.5, high effort), under the owner's delegation of judgement calls (18 Dec
// 2026). Independent check to follow. Not on any page yet. Every tick was matched by program to the owner's copy; the
// exact words are in the project file parenting/13-18y/behaviour-13-17y-first-pass-quotes.md. This file is generated:
// change parenting/13-18y/scripts/build_behaviour.py and behaviour_ev.py (project files), not this file.
// Scope: what is normal (independence, privacy, moods, the developing brain), talking and listening, staying close,
// family rules, consequences, arguments, privacy and trust, independence and responsibility, self-esteem, feelings and
// stress, being a role model, looking after yourself, and when to get help. Mental health, self-harm and eating
// disorders are a signpost only (kind "mentalhealth", links to bodies' own pages for parents), not restated. Sex,
// relationships and consent are out of scope (owner). Curfews, friends, parties, risk-taking and exams are left to
// other topics.
// Age rule (brief, 19 Dec 2026): Raising Children Network by its printed "Suitable for" label (9-18 and 11-18 count);
// AAP teen-hub pages without their own ages = 12 to 17 years, the AAP's "Middle Adolescence (Ages 14 to 17)" section
// by its heading; KidsHealth NZ pages tagged 13-15 and 16-18 = 13 to 18 years; NJi "Jongere" = 16 and over. Pages that
// say only "teenager" count as "no age given". Safeguard for wide bands: SPANS, NOT_COUNTED and AGE_STATED, checked
// by the test (all 60 points hold for the whole band).
// Calls (for ../DECISIONS.md; detail in the quotes file): NHS lines given as Family Lives' advice count as the NHS's;
// UNICEF's interviews with Dr Lisa Damour count as UNICEF's, with a note; KidsHealth NZ's Parenting Teens pages
// (written with Northland DHB) count as KidsHealth NZ's, by its own sentences only; only the general lines of Spain's
// AEP COVID-19 confinement page are used; the AAP's "Disciplining Older Children" (Family Life, 2015) gives no age
// and "Next Stop Adulthood" (teen hub, 2009) is flagged as older than 10 years; the help points H3, H5 and H4 draw on
// signpost pages, as the brief allows for when bodies advise getting help. D10, A6, A7 and H4 are safety-related.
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
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-cope-with-your-teenager", "nhs-teen-aggression-arguments", "nhs-talk-to-your-teenager", "nhs-emm-childrens-mental-health", "nhs-eating-disorders-advice-parents", "nhs-self-harm-help-someone"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-depression-children-teenagers", "hse-help-someone-who-self-harms"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-stages-of-adolescence", "aap-teenage-brain", "aap-disciplining-older-children", "aap-next-stop-adulthood", "aap-teen-mental-health-signs", "aap-self-harm", "aap-eating-disorders"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-talk-with-your-teen", "cps-mental-health"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-behaviour-overview-teens", "rcn-encouraging-positive-behaviour-teens", "rcn-disrespectful-behaviour", "rcn-conflict-management-teens", "rcn-communicating-teens", "rcn-privacy-trust-teen-years", "rcn-independence-teens", "rcn-teen-development", "rcn-stress-in-teens", "rcn-risky-behaviour", "rcn-teen-mental-health", "rcn-self-harm-teens"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-jongere-algemeen", "nji-jongere-structuur-grenzen", "nji-jongere-relatie-met-kind", "nji-jongere-stress-groepsdruk", "nji-gaat-het-goed-met-mijn-puber"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-tf-teenager-i-trivsel", "sst-tf-du-goer-en-forskel", "sst-tf-tillid-og-respekt", "sst-tf-beloenning-konsekvenser", "sst-tf-til-diskussion", "sst-tf-vaer-nysgerrig", "sst-tf-forstaa-hjernen", "sst-tf-hjernens-udvikling", "sst-tf-relation-overvaagning", "sst-tf-hvornaar-bekymre"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-padres-adolescentes-relacion", "aep-comunicarnos-con-hijos", "aep-padres-adolescentes-situacion", "aep-entendiendo-cerebro", "aep-resiliencia-infancia-adolescencia", "aep-salud-mental-adolescencia"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["1177-nar-barn-mar-psykiskt-daligt"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-bonding-with-teenager", "hpb-nurturing-self-esteem", "hpb-14-ways-mental-wellbeing"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-11-tips-communicating-teen", "unicef-teen-meltdown", "unicef-teen-self-confidence", "unicef-mh-conversation-14-18"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-parenting-teens-introduction", "kidshealth-parenting-teens-boundaries", "kidshealth-parenting-teens-communication", "kidshealth-parenting-teens-relationships", "kidshealth-parenting-teens-quality-time", "kidshealth-parenting-teens-role-model", "kidshealth-parenting-teens-know-what-up-to", "kidshealth-parenting-teens-teenage-brain", "kidshealth-adolescent-brain-development", "kidshealth-eating-disorders", "kidshealth-self-harm"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "SST", "AEP", "1177"];

export type Section = "normal" | "talk" | "close" | "rules" | "consequences" | "conflict" | "trust" | "independence" | "esteem" | "feelings" | "example" | "yourself" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/13-18y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N1", "section": "normal", "text": "Wanting more independence is a normal part of growing up in the teenage years.", "says": {"NHS": ["nhs-cope-with-your-teenager"], "AAP": ["aap-stages-of-adolescence"], "CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-behaviour-overview-teens", "rcn-independence-teens"], "NL": ["nji-jongere-algemeen"], "SST": ["sst-tf-teenager-i-trivsel"], "AEP": ["aep-padres-adolescentes-relacion"], "HPB": ["hpb-bonding-with-teenager"]}, "range": {"NHS": "no age given", "CPS": "no age given", "NL": "16 and over", "SST": "no age given", "AEP": "no age given", "HPB": "no age given"}},
  {"id": "N2", "section": "normal", "text": "Pushing against rules and limits is a normal part of the teenage years.", "says": {"CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-behaviour-overview-teens"], "AEP": ["aep-padres-adolescentes-relacion"], "KH": ["kidshealth-parenting-teens-boundaries"]}, "range": {"CPS": "no age given", "AEP": "no age given"}},
  {"id": "N3", "section": "normal", "text": "Some disagreement and conflict with parents is normal at this age.", "says": {"AAP": ["aap-stages-of-adolescence"], "RCN": ["rcn-conflict-management-teens", "rcn-communicating-teens"], "SST": ["sst-tf-til-diskussion"], "AEP": ["aep-padres-adolescentes-relacion"], "KH": ["kidshealth-parenting-teens-relationships"]}, "range": {"AAP": "14 to 17 years", "SST": "no age given", "AEP": "no age given"}},
  {"id": "N4", "section": "normal", "text": "Teenagers often want more privacy, and more time on their own or with friends.", "says": {"NHS": ["nhs-cope-with-your-teenager"], "AAP": ["aap-stages-of-adolescence"], "CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-communicating-teens", "rcn-privacy-trust-teen-years"], "SST": ["sst-tf-relation-overvaagning"], "AEP": ["aep-padres-adolescentes-relacion"], "HPB": ["hpb-bonding-with-teenager"], "KH": ["kidshealth-parenting-teens-relationships", "kidshealth-parenting-teens-know-what-up-to"]}, "range": {"NHS": "no age given", "AAP": "14 to 17 years", "CPS": "no age given", "SST": "no age given", "AEP": "no age given", "HPB": "no age given"}},
  {"id": "N6", "section": "normal", "text": "Mood swings and strong emotions are common in the teenage years.", "says": {"NHS": ["nhs-cope-with-your-teenager"], "AAP": ["aap-teenage-brain"], "RCN": ["rcn-behaviour-overview-teens", "rcn-teen-development"], "SST": ["sst-tf-forstaa-hjernen"], "HPB": ["hpb-bonding-with-teenager"], "UNICEF": ["unicef-teen-meltdown"]}, "range": {"NHS": "no age given", "SST": "no age given", "HPB": "no age given", "UNICEF": "no age given"}},
  {"id": "N7", "section": "normal", "text": "A teenager's brain is still developing, especially the parts that handle planning, decisions and self-control.", "says": {"AAP": ["aap-stages-of-adolescence", "aap-teenage-brain"], "CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-behaviour-overview-teens", "rcn-independence-teens"], "SST": ["sst-tf-hjernens-udvikling"], "AEP": ["aep-entendiendo-cerebro"], "KH": ["kidshealth-parenting-teens-teenage-brain"]}, "range": {"CPS": "no age given", "SST": "no age given", "AEP": "no age given"}, "detail": {"AAP": "Some parts, such as the prefrontal cortex, are not fully mature until about 24.", "RCN": "The parts that control impulses don't mature fully until about age 25.", "AEP": "The prefrontal cortex matures at about 25.", "KH": "The change starts around puberty and goes on to the mid-20s."}},
  {"id": "N8", "section": "normal", "text": "Teenagers often act on their feelings and may not think through the consequences of what they do.", "says": {"NHS": ["nhs-cope-with-your-teenager"], "AAP": ["aap-stages-of-adolescence", "aap-teenage-brain"], "RCN": ["rcn-conflict-management-teens", "rcn-privacy-trust-teen-years"], "NL": ["nji-jongere-stress-groepsdruk"], "AEP": ["aep-entendiendo-cerebro"], "KH": ["kidshealth-parenting-teens-teenage-brain", "kidshealth-adolescent-brain-development"]}, "range": {"NHS": "no age given", "NL": "16 and over", "AEP": "no age given"}},
  {"id": "N9", "section": "normal", "text": "Teenagers still need their parents' love and support.", "says": {"AAP": ["aap-stages-of-adolescence", "aap-disciplining-older-children"], "RCN": ["rcn-behaviour-overview-teens", "rcn-communicating-teens"], "NL": ["nji-jongere-algemeen"], "SST": ["sst-tf-du-goer-en-forskel"], "AEP": ["aep-padres-adolescentes-relacion"], "KH": ["kidshealth-parenting-teens-quality-time"]}, "range": {"NL": "16 and over", "SST": "no age given", "AEP": "no age given"}},
  {"id": "T1", "section": "talk", "text": "When your teenager wants to talk, stop what you are doing and give them your full attention.", "says": {"RCN": ["rcn-communicating-teens", "rcn-privacy-trust-teen-years"], "HPB": ["hpb-14-ways-mental-wellbeing"], "UNICEF": ["unicef-11-tips-communicating-teen"], "KH": ["kidshealth-parenting-teens-communication"]}, "range": {"HPB": "no age given", "UNICEF": "no age given"}},
  {"id": "T3", "section": "talk", "text": "Try not to judge your teenager when they talk to you.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-communicating-teens"], "AEP": ["aep-padres-adolescentes-relacion"], "UNICEF": ["unicef-11-tips-communicating-teen"], "KH": ["kidshealth-parenting-teens-relationships"]}, "range": {"NHS": "no age given", "CPS": "no age given", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "T4", "section": "talk", "text": "Ask open questions to help your teenager talk.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "RCN": ["rcn-communicating-teens"], "UNICEF": ["unicef-11-tips-communicating-teen"], "KH": ["kidshealth-parenting-teens-communication"]}, "range": {"NHS": "no age given", "UNICEF": "no age given"}},
  {"id": "T6", "section": "talk", "text": "Take your teenager's opinions seriously, even when you disagree.", "says": {"CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-encouraging-positive-behaviour-teens"], "NL": ["nji-jongere-structuur-grenzen"], "UNICEF": ["unicef-11-tips-communicating-teen"]}, "range": {"CPS": "no age given", "NL": "16 and over", "UNICEF": "no age given"}},
  {"id": "T7", "section": "talk", "text": "Show an interest in your teenager's life and the things they care about.", "says": {"CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-independence-teens"], "SST": ["sst-tf-vaer-nysgerrig"], "HPB": ["hpb-bonding-with-teenager"], "UNICEF": ["unicef-11-tips-communicating-teen"], "KH": ["kidshealth-parenting-teens-quality-time"]}, "range": {"CPS": "no age given", "SST": "no age given", "HPB": "no age given", "UNICEF": "no age given"}},
  {"id": "T9", "section": "talk", "text": "Try not to nag your teenager: they are likely to stop listening.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "RCN": ["rcn-disrespectful-behaviour"], "NL": ["nji-jongere-structuur-grenzen"], "KH": ["kidshealth-parenting-teens-communication"]}, "range": {"NHS": "no age given", "NL": "16 and over"}, "detail": {"NL": "Advice they haven't asked for can come across as nagging."}},
  {"id": "T13", "section": "talk", "text": "Don't force a conversation: let your teenager know you are there whenever they want to talk.", "says": {"CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-communicating-teens"], "UNICEF": ["unicef-11-tips-communicating-teen"], "KH": ["kidshealth-parenting-teens-communication"]}, "range": {"CPS": "no age given", "UNICEF": "no age given"}},
  {"id": "T14", "section": "talk", "text": "Ask before giving advice: sometimes your teenager just wants to be heard.", "says": {"CPS": ["cps-talk-with-your-teen"], "NL": ["nji-jongere-structuur-grenzen"], "UNICEF": ["unicef-teen-meltdown"], "KH": ["kidshealth-parenting-teens-relationships"]}, "range": {"CPS": "no age given", "NL": "16 and over", "UNICEF": "no age given"}, "detail": {"NL": "Advice they haven't asked for can come across as nagging."}},
  {"id": "C1", "section": "close", "text": "Spend regular time with your teenager doing things you both enjoy.", "says": {"CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-communicating-teens"], "HPB": ["hpb-bonding-with-teenager"], "UNICEF": ["unicef-11-tips-communicating-teen"], "KH": ["kidshealth-parenting-teens-quality-time"]}, "range": {"CPS": "no age given", "HPB": "no age given", "UNICEF": "no age given"}, "detail": {"KH": "For example, 15 or 20 minutes a day."}},
  {"id": "C2", "section": "close", "text": "Eat together as a family regularly.", "says": {"AAP": ["aap-next-stop-adulthood"], "CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-communicating-teens", "rcn-privacy-trust-teen-years"], "KH": ["kidshealth-parenting-teens-quality-time"]}, "range": {"CPS": "no age given"}},
  {"id": "C3", "section": "close", "text": "Keep showing your teenager that you love them.", "says": {"RCN": ["rcn-communicating-teens", "rcn-independence-teens"], "HPB": ["hpb-nurturing-self-esteem"], "UNICEF": ["unicef-11-tips-communicating-teen"], "KH": ["kidshealth-parenting-teens-introduction"]}, "range": {"HPB": "no age given", "UNICEF": "no age given"}, "detail": {"UNICEF": "Be affectionate in whatever way is comfortable for your teen."}},
  {"id": "R1", "section": "rules", "text": "Set clear rules and limits for your teenager.", "says": {"NHS": ["nhs-cope-with-your-teenager"], "AAP": ["aap-stages-of-adolescence"], "RCN": ["rcn-encouraging-positive-behaviour-teens", "rcn-independence-teens"], "NL": ["nji-jongere-stress-groepsdruk"], "AEP": ["aep-padres-adolescentes-relacion"], "KH": ["kidshealth-parenting-teens-boundaries", "kidshealth-adolescent-brain-development"]}, "range": {"NHS": "no age given", "NL": "16 and over", "AEP": "no age given"}},
  {"id": "R3", "section": "rules", "text": "Involve your teenager in agreeing the family rules.", "says": {"AAP": ["aap-disciplining-older-children"], "RCN": ["rcn-behaviour-overview-teens", "rcn-encouraging-positive-behaviour-teens", "rcn-risky-behaviour"], "NL": ["nji-jongere-structuur-grenzen"], "SST": ["sst-tf-til-diskussion"], "KH": ["kidshealth-parenting-teens-boundaries"]}, "range": {"AAP": "no age given", "NL": "16 and over", "SST": "no age given"}},
  {"id": "R4", "section": "rules", "text": "Explain the reasons for your rules and decisions.", "says": {"AAP": ["aap-next-stop-adulthood"], "RCN": ["rcn-conflict-management-teens"], "NL": ["nji-jongere-structuur-grenzen"], "HPB": ["hpb-bonding-with-teenager"], "KH": ["kidshealth-parenting-teens-boundaries"]}, "range": {"NL": "16 and over", "HPB": "no age given"}, "detail": {"AAP": "For example, present a curfew as a matter of safety."}},
  {"id": "PR1", "section": "rules", "text": "Notice and praise your teenager's good behaviour.", "says": {"AAP": ["aap-disciplining-older-children"], "RCN": ["rcn-encouraging-positive-behaviour-teens"], "SST": ["sst-tf-beloenning-konsekvenser"], "HPB": ["hpb-nurturing-self-esteem"], "UNICEF": ["unicef-11-tips-communicating-teen"], "KH": ["kidshealth-parenting-teens-communication"]}, "range": {"AAP": "no age given", "SST": "no age given", "HPB": "no age given", "UNICEF": "no age given"}},
  {"id": "D1", "section": "consequences", "text": "Agree in advance what will happen if a rule is broken.", "says": {"CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-encouraging-positive-behaviour-teens"], "KH": ["kidshealth-parenting-teens-boundaries"]}, "range": {"CPS": "no age given"}},
  {"id": "D2", "section": "consequences", "text": "If a rule is broken, follow through with the consequence you agreed.", "says": {"NHS": ["nhs-cope-with-your-teenager", "nhs-teen-aggression-arguments"], "RCN": ["rcn-encouraging-positive-behaviour-teens"], "NL": ["nji-jongere-structuur-grenzen"], "KH": ["kidshealth-parenting-teens-boundaries"]}, "range": {"NHS": "no age given", "NL": "16 and over"}},
  {"id": "D3", "section": "consequences", "text": "Losing a privilege can be a consequence when a rule is broken.", "says": {"AAP": ["aap-disciplining-older-children"], "RCN": ["rcn-disrespectful-behaviour", "rcn-privacy-trust-teen-years"], "KH": ["kidshealth-parenting-teens-boundaries"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "For example, use of the car or time with friends.", "RCN": "For example, for a one-off breach of trust, or for rudeness, swearing or name-calling."}},
  {"id": "D7", "section": "consequences", "text": "Focus on the behaviour, not on your teenager as a person.", "says": {"RCN": ["rcn-disrespectful-behaviour", "rcn-conflict-management-teens", "rcn-privacy-trust-teen-years"], "SST": ["sst-tf-beloenning-konsekvenser"], "HPB": ["hpb-14-ways-mental-wellbeing"], "KH": ["kidshealth-parenting-teens-communication"]}, "range": {"SST": "no age given", "HPB": "no age given"}},
  {"id": "D8", "section": "consequences", "text": "Try not to shout at your teenager.", "says": {"NL": ["nji-jongere-structuur-grenzen"], "SST": ["sst-tf-tillid-og-respekt"], "KH": ["kidshealth-parenting-teens-boundaries"]}, "range": {"NL": "16 and over", "SST": "no age given"}},
  {"id": "D10", "section": "consequences", "text": "Never use violence towards your teenager.", "says": {"NHS": ["nhs-teen-aggression-arguments"], "KH": ["kidshealth-parenting-teens-role-model"]}, "safety": true, "range": {"NHS": "no age given"}, "detail": {"NHS": "This sets an example that violence is not OK.", "KH": "Harsh words or violence teach your teen that it is OK to disrespect people."}},
  {"id": "A1", "section": "conflict", "text": "Stay calm when you disagree with your teenager.", "says": {"NHS": ["nhs-cope-with-your-teenager", "nhs-teen-aggression-arguments"], "AAP": ["aap-teenage-brain"], "CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-disrespectful-behaviour", "rcn-conflict-management-teens"], "NL": ["nji-jongere-structuur-grenzen"], "SST": ["sst-tf-tillid-og-respekt"]}, "range": {"NHS": "no age given", "CPS": "no age given", "NL": "16 and over", "SST": "no age given"}},
  {"id": "A2", "section": "conflict", "text": "If an argument gets heated, take a break and come back to it when you are both calm.", "says": {"NHS": ["nhs-teen-aggression-arguments"], "CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-disrespectful-behaviour", "rcn-conflict-management-teens"], "AEP": ["aep-padres-adolescentes-relacion"], "HPB": ["hpb-bonding-with-teenager"], "KH": ["kidshealth-parenting-teens-boundaries"]}, "range": {"NHS": "no age given", "CPS": "no age given", "AEP": "no age given", "HPB": "no age given"}, "detail": {"NHS": "For example, tell your teen you will walk away and come back in half an hour."}},
  {"id": "A3", "section": "conflict", "text": "Pick your battles: let small things go so you can focus on what matters most.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "RCN": ["rcn-encouraging-positive-behaviour-teens", "rcn-conflict-management-teens"], "SST": ["sst-tf-til-diskussion"], "AEP": ["aep-padres-adolescentes-situacion"]}, "range": {"NHS": "no age given", "SST": "no age given", "AEP": "no age given"}},
  {"id": "A6", "section": "conflict", "text": "Make it clear to your teenager that violence is never acceptable.", "says": {"NHS": ["nhs-teen-aggression-arguments"], "RCN": ["rcn-conflict-management-teens"]}, "safety": true, "range": {"NHS": "no age given"}},
  {"id": "A7", "section": "conflict", "text": "If your teenager is violent towards you, get help.", "says": {"NHS": ["nhs-teen-aggression-arguments"], "RCN": ["rcn-conflict-management-teens"]}, "safety": true, "range": {"NHS": "no age given"}, "detail": {"NHS": "If walking away doesn't help, call the police: you have the right to protect yourself.", "RCN": "A family violence counselling service can help."}},
  {"id": "P1", "section": "trust", "text": "Respect your teenager's need for privacy and a space of their own.", "says": {"NHS": ["nhs-cope-with-your-teenager"], "AAP": ["aap-next-stop-adulthood"], "CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-encouraging-positive-behaviour-teens"], "AEP": ["aep-padres-adolescentes-situacion"], "HPB": ["hpb-bonding-with-teenager"], "KH": ["kidshealth-parenting-teens-know-what-up-to"]}, "range": {"NHS": "no age given", "CPS": "no age given", "AEP": "no age given", "HPB": "no age given"}},
  {"id": "P2", "section": "trust", "text": "Don't go through your teenager's phone or private things without asking.", "says": {"RCN": ["rcn-encouraging-positive-behaviour-teens", "rcn-privacy-trust-teen-years"], "SST": ["sst-tf-tillid-og-respekt"], "AEP": ["aep-padres-adolescentes-situacion"]}, "range": {"SST": "no age given", "AEP": "no age given"}, "detail": {"RCN": "For example, reading their diary or checking their email.", "AEP": "For example, knock before going into their room, and don't take their phone without asking."}},
  {"id": "P5", "section": "trust", "text": "A trusting relationship works better than checking up on your teenager all the time.", "says": {"RCN": ["rcn-privacy-trust-teen-years"], "NL": ["nji-jongere-structuur-grenzen", "nji-jongere-relatie-met-kind"], "SST": ["sst-tf-relation-overvaagning"]}, "range": {"NL": "16 and over", "SST": "no age given"}},
  {"id": "P8", "section": "trust", "text": "If your teenager tells you something you don't like, try to stay calm so they keep talking to you.", "says": {"RCN": ["rcn-conflict-management-teens", "rcn-communicating-teens"], "SST": ["sst-tf-relation-overvaagning"], "KH": ["kidshealth-parenting-teens-relationships"]}, "range": {"SST": "no age given"}},
  {"id": "I1", "section": "independence", "text": "Give your teenager more independence gradually as they grow.", "says": {"AAP": ["aap-stages-of-adolescence", "aap-next-stop-adulthood"], "RCN": ["rcn-communicating-teens"], "NL": ["nji-jongere-structuur-grenzen"], "SST": ["sst-tf-teenager-i-trivsel"], "KH": ["kidshealth-adolescent-brain-development"]}, "range": {"NL": "16 and over", "SST": "no age given"}, "detail": {"AAP": "As your child takes on responsibility."}},
  {"id": "I2", "section": "independence", "text": "Give your teenager responsibilities, such as jobs at home.", "says": {"AAP": ["aap-next-stop-adulthood"], "CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-encouraging-positive-behaviour-teens"], "SST": ["sst-tf-til-diskussion"], "HPB": ["hpb-14-ways-mental-wellbeing"], "UNICEF": ["unicef-teen-self-confidence"]}, "range": {"CPS": "no age given", "SST": "no age given", "HPB": "no age given", "UNICEF": "no age given"}},
  {"id": "I3", "section": "independence", "text": "Help your teenager learn to make decisions by thinking through the options with them.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "AAP": ["aap-next-stop-adulthood"], "CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-independence-teens"], "NL": ["nji-jongere-structuur-grenzen"], "KH": ["kidshealth-parenting-teens-boundaries"]}, "range": {"NHS": "no age given", "CPS": "no age given", "NL": "16 and over"}},
  {"id": "D6", "section": "independence", "text": "Let your teenager learn from their own mistakes, as long as they are safe.", "says": {"NHS": ["nhs-cope-with-your-teenager"], "AAP": ["aap-disciplining-older-children", "aap-next-stop-adulthood"], "RCN": ["rcn-independence-teens"], "NL": ["nji-jongere-stress-groepsdruk"], "SST": ["sst-tf-teenager-i-trivsel"], "KH": ["kidshealth-parenting-teens-introduction", "kidshealth-parenting-teens-boundaries"]}, "range": {"NHS": "no age given", "NL": "16 and over", "SST": "no age given"}, "detail": {"NHS": "As long as they are safe; accept they might do things differently to you."}},
  {"id": "E1", "section": "esteem", "text": "Encourage activities your teenager enjoys and can do well: they build confidence.", "says": {"RCN": ["rcn-behaviour-overview-teens"], "AEP": ["aep-resiliencia-infancia-adolescencia"], "HPB": ["hpb-bonding-with-teenager", "hpb-14-ways-mental-wellbeing"], "UNICEF": ["unicef-teen-self-confidence"]}, "range": {"AEP": "no age given", "HPB": "no age given", "UNICEF": "no age given"}},
  {"id": "E2", "section": "esteem", "text": "Praise and recognise your teenager's effort.", "says": {"RCN": ["rcn-behaviour-overview-teens"], "SST": ["sst-tf-teenager-i-trivsel", "sst-tf-beloenning-konsekvenser"], "HPB": ["hpb-14-ways-mental-wellbeing"]}, "range": {"SST": "no age given", "HPB": "no age given"}},
  {"id": "E3", "section": "esteem", "text": "Point out your teenager's strengths and successes.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "AAP": ["aap-stages-of-adolescence"], "AEP": ["aep-resiliencia-infancia-adolescencia"], "HPB": ["hpb-nurturing-self-esteem"], "KH": ["kidshealth-parenting-teens-communication"]}, "range": {"NHS": "no age given", "AEP": "no age given", "HPB": "no age given"}},
  {"id": "F1", "section": "feelings", "text": "Accept and acknowledge your teenager's feelings, rather than dismissing them.", "says": {"CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-independence-teens"], "NL": ["nji-jongere-stress-groepsdruk"], "SST": ["sst-tf-beloenning-konsekvenser"], "HPB": ["hpb-bonding-with-teenager"], "UNICEF": ["unicef-11-tips-communicating-teen", "unicef-teen-meltdown"], "KH": ["kidshealth-adolescent-brain-development"]}, "range": {"CPS": "no age given", "NL": "16 and over", "SST": "no age given", "HPB": "no age given", "UNICEF": "no age given"}},
  {"id": "F2", "section": "feelings", "text": "When your teenager is very upset, give them space and time to calm down.", "says": {"NHS": ["nhs-teen-aggression-arguments"], "RCN": ["rcn-conflict-management-teens"], "NL": ["nji-jongere-stress-groepsdruk"], "HPB": ["hpb-bonding-with-teenager"]}, "range": {"NHS": "no age given", "NL": "16 and over", "HPB": "no age given"}},
  {"id": "F3", "section": "feelings", "text": "Help your teenager learn ways to calm themselves, such as slow, deep breathing.", "says": {"NHS": ["nhs-teen-aggression-arguments"], "RCN": ["rcn-stress-in-teens"], "HPB": ["hpb-14-ways-mental-wellbeing"], "UNICEF": ["unicef-teen-meltdown"]}, "range": {"NHS": "no age given", "HPB": "no age given", "UNICEF": "no age given"}, "detail": {"RCN": "For example, a walk, music, a bath, or breathing, muscle relaxation or mindfulness exercises.", "HPB": "For example, closing their eyes and thinking happy thoughts."}},
  {"id": "F5", "section": "feelings", "text": "If your teenager seems stressed or not themselves, tell them you have noticed and that you are there for them.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "RCN": ["rcn-disrespectful-behaviour", "rcn-stress-in-teens"], "UNICEF": ["unicef-11-tips-communicating-teen"]}, "range": {"NHS": "no age given", "UNICEF": "no age given"}},
  {"id": "M1", "section": "example", "text": "Be a good role model: teenagers learn from how you behave.", "says": {"NHS": ["nhs-teen-aggression-arguments"], "AAP": ["aap-stages-of-adolescence", "aap-disciplining-older-children"], "RCN": ["rcn-encouraging-positive-behaviour-teens"], "SST": ["sst-tf-du-goer-en-forskel"], "HPB": ["hpb-14-ways-mental-wellbeing"], "KH": ["kidshealth-parenting-teens-role-model"]}, "range": {"NHS": "no age given", "SST": "no age given", "HPB": "no age given"}},
  {"id": "M2", "section": "example", "text": "Follow your own rules and advice.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "RCN": ["rcn-behaviour-overview-teens", "rcn-encouraging-positive-behaviour-teens"], "SST": ["sst-tf-du-goer-en-forskel"], "AEP": ["aep-comunicarnos-con-hijos"]}, "range": {"NHS": "no age given", "SST": "no age given", "AEP": "no age given"}},
  {"id": "M3", "section": "example", "text": "Show your teenager calm, respectful ways of dealing with stress and disagreements.", "says": {"NHS": ["nhs-teen-aggression-arguments"], "AAP": ["aap-next-stop-adulthood"], "RCN": ["rcn-encouraging-positive-behaviour-teens", "rcn-conflict-management-teens", "rcn-stress-in-teens"], "HPB": ["hpb-14-ways-mental-wellbeing"], "KH": ["kidshealth-parenting-teens-role-model"]}, "range": {"NHS": "no age given", "HPB": "no age given"}},
  {"id": "A8", "section": "example", "text": "If you get it wrong, say sorry to your teenager.", "says": {"AAP": ["aap-next-stop-adulthood"], "RCN": ["rcn-encouraging-positive-behaviour-teens", "rcn-conflict-management-teens", "rcn-privacy-trust-teen-years"], "SST": ["sst-tf-tillid-og-respekt"], "KH": ["kidshealth-parenting-teens-role-model"]}, "range": {"SST": "no age given"}},
  {"id": "Y1", "section": "yourself", "text": "Look after yourself as well as your teenager.", "says": {"NHS": ["nhs-cope-with-your-teenager"], "RCN": ["rcn-disrespectful-behaviour", "rcn-independence-teens"], "SST": ["sst-tf-tillid-og-respekt"]}, "range": {"NHS": "no age given", "SST": "no age given"}, "detail": {"NHS": "Parenting a teenager can be exhausting."}},
  {"id": "Y3", "section": "yourself", "text": "Talk to people you trust about your worries, such as friends, family or other parents.", "says": {"NHS": ["nhs-cope-with-your-teenager"], "RCN": ["rcn-behaviour-overview-teens", "rcn-disrespectful-behaviour"], "SST": ["sst-tf-relation-overvaagning"]}, "range": {"NHS": "no age given", "SST": "no age given"}},
  {"id": "Y4", "section": "yourself", "text": "When you feel angry or stressed, take time to calm yourself, for example with slow breathing.", "says": {"NHS": ["nhs-teen-aggression-arguments"], "AAP": ["aap-teenage-brain"], "RCN": ["rcn-conflict-management-teens"], "KH": ["kidshealth-parenting-teens-boundaries"]}, "range": {"NHS": "no age given"}},
  {"id": "H2", "section": "help", "text": "If you are worried about your teenager, talk to your doctor.", "says": {"NHS": ["nhs-cope-with-your-teenager"], "AAP": ["aap-teenage-brain"], "CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-behaviour-overview-teens", "rcn-disrespectful-behaviour", "rcn-teen-development"]}, "range": {"NHS": "no age given", "CPS": "no age given"}},
  {"id": "H3", "section": "help", "text": "Big or sudden changes in your teenager's mood or behaviour, such as withdrawing from family and friends, can be a sign that they need help.", "says": {"AAP": ["aap-teenage-brain"], "CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-behaviour-overview-teens", "rcn-privacy-trust-teen-years"], "AEP": ["aep-salud-mental-adolescencia"]}, "range": {"CPS": "no age given", "AEP": "no age given"}},
  {"id": "H5", "section": "help", "text": "Get help if worrying changes in your teenager's mood or behaviour go on for weeks rather than days.", "says": {"RCN": ["rcn-teen-mental-health"], "AEP": ["aep-salud-mental-adolescencia"]}, "range": {"AEP": "no age given"}, "detail": {"RCN": "If the signs go on for more than a few weeks, talk with your child, then get professional help.", "AEP": "Seek advice if low mood lasts more than two weeks."}},
  {"id": "H4", "section": "help", "text": "If your teenager talks about suicide or harming themselves, get help straight away.", "says": {"HSE": ["hse-depression-children-teenagers"], "AAP": ["aap-teen-mental-health-signs"], "CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-teen-mental-health"], "AEP": ["aep-salud-mental-adolescencia"]}, "safety": true, "range": {"HSE": "no age given", "CPS": "no age given", "AEP": "no age given"}, "detail": {"HSE": "Contact a GP or GP out of hours, or bring your child to an emergency department.", "AAP": "Call your child's doctor or mental health provider right away; in a crisis, call a crisis line.", "CPS": "Call your doctor right away.", "RCN": "Seek urgent professional help.", "AEP": "Take it seriously and contact health professionals."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Growing up: what to expect", intro: "What bodies describe as usual between the 13th and 18th birthdays. Ages are given where bodies agree for only part of that time." },
  { id: "talk", theme: "behaviour", title: "Talking and listening" },
  { id: "close", theme: "behaviour", title: "Staying close" },
  { id: "rules", theme: "behaviour", title: "Family rules and limits" },
  { id: "consequences", theme: "behaviour", title: "When rules are broken" },
  { id: "conflict", theme: "behaviour", title: "Arguments and conflict" },
  { id: "trust", theme: "behaviour", title: "Privacy and trust" },
  { id: "independence", theme: "behaviour", title: "Independence and responsibility" },
  { id: "esteem", theme: "behaviour", title: "Confidence and self-esteem" },
  { id: "feelings", theme: "behaviour", title: "Feelings and stress" },
  { id: "example", theme: "behaviour", title: "Being a role model" },
  { id: "yourself", theme: "yourself", title: "Looking after yourself" },
  { id: "help", theme: "help", title: "Behaviour, feelings and family life" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [
  {"section": "help", "kind": "mentalhealth", "says": {"NHS": ["nhs-emm-childrens-mental-health", "nhs-eating-disorders-advice-parents", "nhs-self-harm-help-someone"], "HSE": ["hse-depression-children-teenagers", "hse-help-someone-who-self-harms"], "AAP": ["aap-teen-mental-health-signs", "aap-self-harm", "aap-eating-disorders"], "CPS": ["cps-mental-health"], "RCN": ["rcn-teen-mental-health", "rcn-self-harm-teens"], "NL": ["nji-gaat-het-goed-met-mijn-puber"], "SST": ["sst-tf-hvornaar-bekymre"], "AEP": ["aep-salud-mental-adolescencia"], "1177": ["1177-nar-barn-mar-psykiskt-daligt"], "UNICEF": ["unicef-mh-conversation-14-18"], "KH": ["kidshealth-eating-disorders", "kidshealth-self-harm"]}},
];

/** This topic, for the age page (themes.ts, and the 13–17 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "behaviour", title: "Behaviour, feelings and family life", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [156, 216];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N1": {"NHS": [null], "AAP": [[144, 216]], "CPS": [null], "RCN": [[108, 216]], "NL": [[192, 264]], "SST": [null], "AEP": [null], "HPB": [null]},
  "N2": {"CPS": [null], "RCN": [[108, 216]], "AEP": [null], "KH": [[156, 228]]},
  "N3": {"AAP": [[168, 216]], "RCN": [[108, 216]], "SST": [null], "AEP": [null], "KH": [[156, 228]]},
  "N4": {"NHS": [null], "AAP": [[168, 216]], "CPS": [null], "RCN": [[108, 216]], "SST": [null], "AEP": [null], "HPB": [null], "KH": [[156, 228]]},
  "N6": {"NHS": [null], "AAP": [[144, 216]], "RCN": [[108, 216]], "SST": [null], "HPB": [null], "UNICEF": [null]},
  "N7": {"AAP": [[144, 216], [168, 216]], "CPS": [null], "RCN": [[108, 216]], "SST": [null], "AEP": [null], "KH": [[156, 228]]},
  "N8": {"NHS": [null], "AAP": [[144, 216], [168, 216]], "RCN": [[108, 216]], "NL": [[192, 264]], "AEP": [null], "KH": [[156, 228]]},
  "N9": {"AAP": [[144, 216], null], "RCN": [[108, 216]], "NL": [[192, 264]], "SST": [null], "AEP": [null], "KH": [[156, 228]]},
  "T1": {"RCN": [[108, 216]], "HPB": [null], "UNICEF": [null], "KH": [[156, 228]]},
  "T3": {"NHS": [null], "CPS": [null], "RCN": [[108, 216]], "AEP": [null], "UNICEF": [null], "KH": [[156, 228]]},
  "T4": {"NHS": [null], "RCN": [[108, 216]], "UNICEF": [null], "KH": [[156, 228]]},
  "T6": {"CPS": [null], "RCN": [[108, 216]], "NL": [[192, 264]], "UNICEF": [null]},
  "T7": {"CPS": [null], "RCN": [[108, 216]], "SST": [null], "HPB": [null], "UNICEF": [null], "KH": [[156, 228]]},
  "T9": {"NHS": [null], "RCN": [[108, 216]], "NL": [[192, 264]], "KH": [[156, 228]]},
  "T13": {"CPS": [null], "RCN": [[108, 216]], "UNICEF": [null], "KH": [[156, 228]]},
  "T14": {"CPS": [null], "NL": [[192, 264]], "UNICEF": [null], "KH": [[156, 228]]},
  "C1": {"CPS": [null], "RCN": [[108, 216]], "HPB": [null], "UNICEF": [null], "KH": [[156, 228]]},
  "C2": {"AAP": [[144, 216]], "CPS": [null], "RCN": [[108, 216]], "KH": [[156, 228]]},
  "C3": {"RCN": [[108, 216]], "HPB": [null], "UNICEF": [null], "KH": [[156, 228]]},
  "R1": {"NHS": [null], "AAP": [[144, 216]], "RCN": [[108, 216]], "NL": [[192, 264]], "AEP": [null], "KH": [[156, 228]]},
  "R3": {"AAP": [null], "RCN": [[108, 216], [132, 216]], "NL": [[192, 264]], "SST": [null], "KH": [[156, 228]]},
  "R4": {"AAP": [[144, 216]], "RCN": [[108, 216]], "NL": [[192, 264]], "HPB": [null], "KH": [[156, 228]]},
  "PR1": {"AAP": [null], "RCN": [[108, 216]], "SST": [null], "HPB": [null], "UNICEF": [null], "KH": [[156, 228]]},
  "D1": {"CPS": [null], "RCN": [[108, 216]], "KH": [[156, 228]]},
  "D2": {"NHS": [null], "RCN": [[108, 216]], "NL": [[192, 264]], "KH": [[156, 228]]},
  "D3": {"AAP": [null], "RCN": [[108, 216]], "KH": [[156, 228]]},
  "D7": {"RCN": [[108, 216]], "SST": [null], "HPB": [null], "KH": [[156, 228]]},
  "D8": {"NL": [[192, 264]], "SST": [null], "KH": [[156, 228]]},
  "D10": {"NHS": [null], "KH": [[156, 228]]},
  "A1": {"NHS": [null], "AAP": [[144, 216]], "CPS": [null], "RCN": [[108, 216]], "NL": [[192, 264]], "SST": [null]},
  "A2": {"NHS": [null], "CPS": [null], "RCN": [[108, 216]], "AEP": [null], "HPB": [null], "KH": [[156, 228]]},
  "A3": {"NHS": [null], "RCN": [[108, 216]], "SST": [null], "AEP": [null]},
  "A6": {"NHS": [null], "RCN": [[108, 216]]},
  "A7": {"NHS": [null], "RCN": [[108, 216]]},
  "P1": {"NHS": [null], "AAP": [[144, 216]], "CPS": [null], "RCN": [[108, 216]], "AEP": [null], "HPB": [null], "KH": [[156, 228]]},
  "P2": {"RCN": [[108, 216]], "SST": [null], "AEP": [null]},
  "P5": {"RCN": [[108, 216]], "NL": [[192, 264]], "SST": [null]},
  "P8": {"RCN": [[108, 216]], "SST": [null], "KH": [[156, 228]]},
  "I1": {"AAP": [[144, 216]], "RCN": [[108, 216]], "NL": [[192, 264]], "SST": [null], "KH": [[156, 228]]},
  "I2": {"AAP": [[144, 216]], "CPS": [null], "RCN": [[108, 216]], "SST": [null], "HPB": [null], "UNICEF": [null]},
  "I3": {"NHS": [null], "AAP": [[144, 216]], "CPS": [null], "RCN": [[108, 216]], "NL": [[192, 264]], "KH": [[156, 228]]},
  "D6": {"NHS": [null], "AAP": [[144, 216], null], "RCN": [[108, 216]], "NL": [[192, 264]], "SST": [null], "KH": [[156, 228]]},
  "E1": {"RCN": [[108, 216]], "AEP": [null], "HPB": [null], "UNICEF": [null]},
  "E2": {"RCN": [[108, 216]], "SST": [null], "HPB": [null]},
  "E3": {"NHS": [null], "AAP": [[144, 216]], "AEP": [null], "HPB": [null], "KH": [[156, 228]]},
  "F1": {"CPS": [null], "RCN": [[108, 216]], "NL": [[192, 264]], "SST": [null], "HPB": [null], "UNICEF": [null], "KH": [[156, 228]]},
  "F2": {"NHS": [null], "RCN": [[108, 216]], "NL": [[192, 264]], "HPB": [null]},
  "F3": {"NHS": [null], "RCN": [[108, 216]], "HPB": [null], "UNICEF": [null]},
  "F5": {"NHS": [null], "RCN": [[108, 216]], "UNICEF": [null]},
  "M1": {"NHS": [null], "AAP": [[144, 216], null], "RCN": [[108, 216]], "SST": [null], "HPB": [null], "KH": [[156, 228]]},
  "M2": {"NHS": [null], "RCN": [[108, 216]], "SST": [null], "AEP": [null]},
  "M3": {"NHS": [null], "AAP": [[144, 216]], "RCN": [[108, 216]], "HPB": [null], "KH": [[156, 228]]},
  "A8": {"AAP": [[144, 216]], "RCN": [[108, 216]], "SST": [null], "KH": [[156, 228]]},
  "Y1": {"NHS": [null], "RCN": [[108, 216]], "SST": [null]},
  "Y3": {"NHS": [null], "RCN": [[108, 216]], "SST": [null]},
  "Y4": {"NHS": [null], "AAP": [[144, 216]], "RCN": [[108, 216]], "KH": [[156, 228]]},
  "H2": {"NHS": [null], "AAP": [[144, 216]], "CPS": [null], "RCN": [[108, 216]]},
  "H3": {"AAP": [[144, 216]], "CPS": [null], "RCN": [[108, 216]], "AEP": [null]},
  "H5": {"RCN": [[108, 216]], "AEP": [null]},
  "H4": {"HSE": [null], "AAP": [[144, 216]], "CPS": [null], "RCN": [[108, 216]], "AEP": [null]},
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
  { ref: "aap-disciplining-older-children", body: "AAP", flag: "last Updated 11/21/2015: older than 10 years" },
  { ref: "aap-next-stop-adulthood", body: "AAP", flag: "last Updated 11/17/2009: older than 10 years" },
  { ref: "nhs-emm-childrens-mental-health", body: "NHS", flag: "no date shown" },
  { ref: "aep-padres-adolescentes-relacion", body: "AEP", flag: "no date shown" },
  { ref: "aep-comunicarnos-con-hijos", body: "AEP", flag: "no date shown" },
  { ref: "aep-padres-adolescentes-situacion", body: "AEP", flag: "no date shown" },
  { ref: "aep-entendiendo-cerebro", body: "AEP", flag: "no date shown" },
  { ref: "aep-resiliencia-infancia-adolescencia", body: "AEP", flag: "no date shown" },
  { ref: "aep-salud-mental-adolescencia", body: "AEP", flag: "no date shown" },
  { ref: "unicef-11-tips-communicating-teen", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-teen-meltdown", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-teen-self-confidence", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-mh-conversation-14-18", body: "UNICEF", flag: "no date shown" },
  { ref: "nji-jongere-algemeen", body: "NL", flag: "no date shown" },
  { ref: "nji-jongere-structuur-grenzen", body: "NL", flag: "no date shown" },
  { ref: "nji-jongere-relatie-met-kind", body: "NL", flag: "no date shown" },
  { ref: "nji-jongere-stress-groepsdruk", body: "NL", flag: "no date shown" },
  { ref: "nji-gaat-het-goed-met-mijn-puber", body: "NL", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 19 Dec 2026; ledgers: project files parenting/13-18y/saved-A.tsv to saved-D.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [
  { id: "rcn-behaviour-overview-teens", file: "rcn_behaviour-overview-teens.html" },
  { id: "rcn-encouraging-positive-behaviour-teens", file: "rcn_encouraging-positive-behaviour-teens.html" },
  { id: "rcn-disrespectful-behaviour", file: "rcn_disrespectful-behaviour.html" },
  { id: "rcn-conflict-management-teens", file: "rcn_conflict-management-teens.html" },
  { id: "rcn-communicating-teens", file: "rcn_communicating-teens.html" },
  { id: "rcn-privacy-trust-teen-years", file: "rcn_privacy-trust-teen-years.html" },
  { id: "rcn-independence-teens", file: "rcn_independence-teens.html" },
  { id: "rcn-teen-development", file: "rcn_teen-development.html" },
  { id: "rcn-stress-in-teens", file: "rcn_stress-in-teens.html" },
  { id: "rcn-risky-behaviour", file: "rcn_risky-behaviour.html" },
  { id: "rcn-teen-mental-health", file: "rcn_teen-mental-health.html" },
  { id: "rcn-self-harm-teens", file: "rcn_self-harm-teens.html" },
  { id: "aap-stages-of-adolescence", file: "aap_stages-of-adolescence.html" },
  { id: "aap-teenage-brain", file: "aap_teenage-brain.html" },
  { id: "aap-disciplining-older-children", file: "aap_disciplining-older-children.html" },
  { id: "aap-next-stop-adulthood", file: "aap_next-stop-adulthood.html" },
  { id: "aap-teen-mental-health-signs", file: "aap_teen-mental-health-signs.html" },
  { id: "aap-self-harm", file: "aap_self-harm.html" },
  { id: "aap-eating-disorders", file: "aap_eating-disorders.html" },
  { id: "cps-talk-with-your-teen", file: "cps_talk-with-your-teen.html" },
  { id: "cps-mental-health", file: "cps_mental-health.html" },
  { id: "nhs-cope-with-your-teenager", file: "nhs_cope-with-your-teenager.html" },
  { id: "nhs-teen-aggression-arguments", file: "nhs_teen-aggression-arguments.html" },
  { id: "nhs-talk-to-your-teenager", file: "nhs_talk-to-your-teenager.html" },
  { id: "nhs-emm-childrens-mental-health", file: "nhs_emm-childrens-mental-health.html" },
  { id: "nhs-eating-disorders-advice-parents", file: "nhs_eating-disorders-advice-parents.html" },
  { id: "nhs-self-harm-help-someone", file: "nhs_self-harm-help-someone.html" },
  { id: "kidshealth-parenting-teens-introduction", file: "kidshealth_parenting-teens-introduction.html" },
  { id: "kidshealth-parenting-teens-boundaries", file: "kidshealth_parenting-teens-boundaries.html" },
  { id: "kidshealth-parenting-teens-communication", file: "kidshealth_parenting-teens-communication.html" },
  { id: "kidshealth-parenting-teens-relationships", file: "kidshealth_parenting-teens-relationships.html" },
  { id: "kidshealth-parenting-teens-quality-time", file: "kidshealth_parenting-teens-quality-time.html" },
  { id: "kidshealth-parenting-teens-role-model", file: "kidshealth_parenting-teens-role-model.html" },
  { id: "kidshealth-parenting-teens-know-what-up-to", file: "kidshealth_parenting-teens-know-what-up-to.html" },
  { id: "kidshealth-parenting-teens-teenage-brain", file: "kidshealth_parenting-teens-teenage-brain.html" },
  { id: "kidshealth-adolescent-brain-development", file: "kidshealth_adolescent-brain-development.html" },
  { id: "kidshealth-eating-disorders", file: "kidshealth_eating-disorders.html" },
  { id: "kidshealth-self-harm", file: "kidshealth_self-harm.html" },
  { id: "sst-tf-teenager-i-trivsel", file: "sst_tf-teenager-i-trivsel.html" },
  { id: "sst-tf-du-goer-en-forskel", file: "sst_tf-du-goer-en-forskel.html" },
  { id: "sst-tf-tillid-og-respekt", file: "sst_tf-tillid-og-respekt.html" },
  { id: "sst-tf-beloenning-konsekvenser", file: "sst_tf-beloenning-konsekvenser.html" },
  { id: "sst-tf-til-diskussion", file: "sst_tf-til-diskussion.html" },
  { id: "sst-tf-vaer-nysgerrig", file: "sst_tf-vaer-nysgerrig.html" },
  { id: "sst-tf-forstaa-hjernen", file: "sst_tf-forstaa-hjernen.html" },
  { id: "sst-tf-hjernens-udvikling", file: "sst_tf-hjernens-udvikling.html" },
  { id: "sst-tf-relation-overvaagning", file: "sst_tf-relation-overvaagning.html" },
  { id: "sst-tf-hvornaar-bekymre", file: "sst_tf-hvornaar-bekymre.html" },
  { id: "aep-padres-adolescentes-relacion", file: "aep_padres-adolescentes-relacion.html" },
  { id: "aep-comunicarnos-con-hijos", file: "aep_comunicarnos-con-hijos.html" },
  { id: "aep-padres-adolescentes-situacion", file: "aep_padres-adolescentes-situacion.html" },
  { id: "aep-entendiendo-cerebro", file: "aep_entendiendo-cerebro.html" },
  { id: "aep-resiliencia-infancia-adolescencia", file: "aep_resiliencia-infancia-adolescencia.html" },
  { id: "aep-salud-mental-adolescencia", file: "aep_salud-mental-adolescencia.html" },
  { id: "hpb-bonding-with-teenager", file: "hpb_bonding-with-teenager.html" },
  { id: "unicef-11-tips-communicating-teen", file: "unicef_11-tips-communicating-teen.html" },
  { id: "unicef-teen-meltdown", file: "unicef_teen-meltdown.html" },
  { id: "unicef-teen-self-confidence", file: "unicef_teen-self-confidence.html" },
  { id: "unicef-mh-conversation-14-18", file: "unicef_mh-conversation-14-18.html" },
  { id: "nji-jongere-algemeen", file: "nji_jongere-algemeen.html" },
  { id: "nji-jongere-structuur-grenzen", file: "nji_jongere-structuur-grenzen.html" },
  { id: "nji-jongere-relatie-met-kind", file: "nji_jongere-relatie-met-kind.html" },
  { id: "nji-jongere-stress-groepsdruk", file: "nji_jongere-stress-groepsdruk.html" },
  { id: "nji-gaat-het-goed-met-mijn-puber", file: "nji_gaat-het-goed-met-mijn-puber.html" },
  { id: "hse-depression-children-teenagers", file: "hse_depression-children-teenagers.html" },
  { id: "hse-help-someone-who-self-harms", file: "hse_help-someone-who-self-harms.html" },
  { id: "1177-nar-barn-mar-psykiskt-daligt", file: "1177_nar-barn-mar-psykiskt-daligt.html" },
];
