// Friends, peer pressure and bullying, 13 to 17 years (13th to 18th birthday): what public health and professional
// bodies advise parents about friendships in the teen years, getting to know their friends, peer influence and peer
// pressure, helping them say no, bullying in person and online (what it is, signs, what to do, the school), if your
// teenager bullies others, standing up for others, and when to get help.
// First pass, 19 Dec 2026, by Claude (Opus 5.5, high effort), under the owner's delegation of judgement calls (18 Dec
// 2026). Independent check to follow.
// Every tick was matched by program to the owner's copy; the exact words are in the project file
// parenting/13-18y/friends-13-17y-first-pass-quotes.md. This file is generated: change
// parenting/13-18y/scripts/build_friends.py and friends_ev.py (project files), not this file.
// Bodies: Raising Children Network, the AAP, KidsHealth NZ (its own sentences only), the Netherlands Youth Institute,
// Denmark's Sundhedsstyrelsen, the Spanish Paediatric Association, 1177, UNICEF, Singapore's HPB, Ireland's HSE, the NHS
// and the Canadian Paediatric Society.
// Romantic relationships, sex and consent are out (owner-level); mental health is a signpost only; online safety in
// general is the screens topic's; substances only where a page speaks of friends or of saying no to them.
// Age rule for this band (brief, 19 Dec 2026): a page counts if its range covers all of 13-17, starts inside the band and
// runs to the 18th birthday or later, or lies wholly inside it; not if it starts before 13 and ends before 18. A page
// with no age counts as "no age given"; a section with its own age heading takes that heading's range. Safeguard for
// wide bands (owner's decision, 6 Dec 2026): SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Calls (for ../DECISIONS.md; detail in the quotes file): UNICEF's cyberbullying and teen interviews count as UNICEF's
// (one rule for the band, after the independent checks; listed for the owner); on Sundhedsstyrelsen's "Er mit barn god mod andre?" only its own text counts,
// not the psychologist's tips it quotes; the HSE's cyberbullying page counts by its parent section and descriptions;
// KidsHealth NZ's "Parenting Teens" pages (reproduced from Northland DHB's Whanau pack) count as KidsHealth NZ. H3 is
// safety-related. Notes give one-body views on timing (YR: 1177) and on reading messages (O4: SST v AEP).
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
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-talk-to-your-teenager", "nhs-cope-with-your-teenager"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-cyberbullying", "hse-preventing-alcohol-drug-use"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-signs-of-bullying", "aap-cyberbullying", "aap-teen-media-smart-safe", "aap-teen-parties", "aap-talk-teen-drugs-alcohol", "aap-underage-drinking-talk", "aap-checkup-13-years", "aap-5cs-older-teens", "aap-stages-of-adolescence", "aap-teen-curfews"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-talk-with-your-teen"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-peer-influence", "rcn-cyberbullying-helping", "rcn-communicating-teens", "rcn-behaviour-overview-teens", "rcn-risky-behaviour", "rcn-going-out-independently-teens", "rcn-frenemies-teens"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-mijn-kind-wordt-gepest", "nji-online-pesten", "nji-gaat-het-goed-met-mijn-puber", "nji-jongere-stress-groepsdruk", "nji-jongere-vrienden-relaties", "nji-jongere-risicogedrag"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-tf-bliver-mit-barn-mobbet", "sst-tf-god-mod-andre", "sst-tf-relation-overvaagning", "sst-tf-indflydelse-alkoholvaner", "sst-10-gode-raad-alkohol"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-bullying", "aep-ciberacoso-prevencion", "aep-prevenir-alcohol-adolescentes", "aep-padres-adolescentes-relacion"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-mobbning", "1177-barn-och-skarmar"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-peer-pressure-media", "hpb-bonding-with-teenager", "hpb-teen-vaping-smoking", "hpb-teen-drug-abuse", "hpb-smoking-alcohol-drugs-teens", "hpb-14-ways-mental-wellbeing", "hpb-mindsg-teen-cyber-wellness"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-bullying", "unicef-safe-online", "unicef-cyberbullying", "unicef-teens-social-media-mh"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-bullying", "kidshealth-parenting-teens-quality-time", "kidshealth-parenting-teens-relationships", "kidshealth-parenting-teens-know-what-up-to", "kidshealth-parenting-teens-parties", "kidshealth-teens-talk-about-drugs"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "SST", "AEP", "1177"];

export type Section = "normal" | "knowing" | "pressure" | "what" | "signs" | "bullied" | "online" | "school" | "bullies" | "bystander" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/13-18y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N1", "section": "normal", "text": "Friends become more important to teenagers.", "says": {"AAP": ["aap-5cs-older-teens"], "RCN": ["rcn-communicating-teens"], "NL": ["nji-jongere-vrienden-relaties"], "AEP": ["aep-padres-adolescentes-relacion"], "HPB": ["hpb-bonding-with-teenager"], "KH": ["kidshealth-parenting-teens-relationships"]}, "range": {"AAP": "15 to 17 years", "NL": "16 and over (Jongere)", "AEP": "no age given", "HPB": "no age given"}, "detail": {"AAP": "For 15 to 17-year-olds: peer groups become more important than ever.", "KH": "It's normal for teenagers to shift their emotional attachment from you to their friends."}},
  {"id": "N2", "section": "normal", "text": "Even as friends matter more, you are still important to your teenager.", "says": {"AAP": ["aap-stages-of-adolescence"], "RCN": ["rcn-peer-influence"], "NL": ["nji-jongere-vrienden-relaties"], "KH": ["kidshealth-parenting-teens-relationships"]}, "range": {"NL": "16 and over (Jongere)"}, "detail": {"RCN": "Your influence is the biggest factor shaping your child's values and long-term choices.", "KH": "Keep a strong family connection, as a safe base for them to come back to."}},
  {"id": "N3", "section": "normal", "text": "Peer pressure and the influence of friends are strong in the teenage years.", "says": {"NHS": ["nhs-cope-with-your-teenager"], "AAP": ["aap-underage-drinking-talk", "aap-stages-of-adolescence", "aap-checkup-13-years"], "RCN": ["rcn-peer-influence"], "NL": ["nji-jongere-stress-groepsdruk", "nji-jongere-risicogedrag"], "SST": ["sst-tf-god-mod-andre"], "HPB": ["hpb-peer-pressure-media", "hpb-mindsg-teen-cyber-wellness"]}, "range": {"NHS": "no age given", "NL": "16 and over (Jongere)", "SST": "no age given"}, "detail": {"AAP": "Between 11 and 18, young people are especially open to the influence of people around them; peer pressure may peak at 14 to 17."}},
  {"id": "N4", "section": "normal", "text": "Peer influence can be positive as well as negative.", "says": {"RCN": ["rcn-peer-influence"], "HPB": ["hpb-bonding-with-teenager"]}, "range": {"HPB": "no age given"}},
  {"id": "N5", "section": "normal", "text": "Teenagers try hard to fit in and be accepted by their friends.", "says": {"AAP": ["aap-checkup-13-years"], "CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-peer-influence"], "SST": ["sst-tf-bliver-mit-barn-mobbet"], "HPB": ["hpb-peer-pressure-media", "hpb-smoking-alcohol-drugs-teens"]}, "range": {"AAP": "13 years (checkup page)", "CPS": "no age given", "SST": "no age given", "HPB": "no age given"}},
  {"id": "G1", "section": "knowing", "text": "Get to know your teenager's friends.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-teen-parties"], "RCN": ["rcn-peer-influence", "rcn-communicating-teens", "rcn-frenemies-teens"], "SST": ["sst-tf-relation-overvaagning"], "AEP": ["aep-prevenir-alcohol-adolescentes"], "HPB": ["hpb-teen-drug-abuse"], "KH": ["kidshealth-parenting-teens-quality-time"]}, "range": {"HSE": "no age given", "SST": "no age given", "AEP": "no age given", "HPB": "no age given"}},
  {"id": "G2", "section": "knowing", "text": "Make your home a welcoming place for your teenager's friends.", "says": {"RCN": ["rcn-peer-influence", "rcn-communicating-teens", "rcn-risky-behaviour", "rcn-frenemies-teens"], "AEP": ["aep-prevenir-alcohol-adolescentes"], "HPB": ["hpb-bonding-with-teenager", "hpb-teen-vaping-smoking"], "KH": ["kidshealth-parenting-teens-quality-time", "kidshealth-parenting-teens-know-what-up-to"]}, "range": {"AEP": "no age given", "HPB": "no age given"}},
  {"id": "G3", "section": "knowing", "text": "Get to know the parents of your teenager's friends.", "says": {"AAP": ["aap-teen-parties"], "RCN": ["rcn-risky-behaviour"], "KH": ["kidshealth-parenting-teens-quality-time"]}},
  {"id": "G3b", "section": "knowing", "text": "Talk with the parents of your teenager's friends, so you can agree on shared rules.", "says": {"AAP": ["aap-teen-curfews"], "SST": ["sst-10-gode-raad-alkohol"], "1177": ["1177-barn-och-skarmar"]}, "range": {"AAP": "no age given", "SST": "no age given", "1177": "no age given"}, "detail": {"AAP": "For example, about curfews.", "SST": "For example, about alcohol.", "1177": "For example, about screens."}},
  {"id": "G4", "section": "knowing", "text": "Ask your teenager about their friends and what they do together.", "says": {"AAP": ["aap-5cs-older-teens"], "RCN": ["rcn-frenemies-teens"], "HPB": ["hpb-bonding-with-teenager"], "KH": ["kidshealth-parenting-teens-quality-time"]}, "range": {"AAP": "15 to 17 years", "HPB": "no age given"}},
  {"id": "G5", "section": "knowing", "text": "Try not to criticise your teenager's friends.", "says": {"RCN": ["rcn-peer-influence", "rcn-frenemies-teens"], "HPB": ["hpb-bonding-with-teenager"]}, "range": {"HPB": "no age given"}, "detail": {"RCN": "It might push your child into seeing them behind your back, or more often."}, "note": "The Spanish Paediatric Association says parents should know that their teenager's circle of friends is essential, and that including and respecting them is a good way to get closer to their child."},
  {"id": "G7", "section": "knowing", "text": "Encourage activities, such as sport or clubs, where your teenager can make friends who share their interests.", "says": {"RCN": ["rcn-peer-influence", "rcn-risky-behaviour", "rcn-frenemies-teens"], "HPB": ["hpb-smoking-alcohol-drugs-teens", "hpb-14-ways-mental-wellbeing"], "UNICEF": ["unicef-bullying"]}, "range": {"HPB": "no age given", "UNICEF": "no age given"}},
  {"id": "G8", "section": "knowing", "text": "Talk with your teenager about what makes a good friend.", "says": {"RCN": ["rcn-communicating-teens", "rcn-frenemies-teens"], "HPB": ["hpb-peer-pressure-media", "hpb-smoking-alcohol-drugs-teens"]}, "range": {"HPB": "no age given"}},
  {"id": "P1", "section": "pressure", "text": "Building your teenager's confidence helps them resist peer pressure.", "says": {"RCN": ["rcn-peer-influence"], "HPB": ["hpb-peer-pressure-media", "hpb-teen-drug-abuse"]}, "range": {"HPB": "no age given"}},
  {"id": "P2", "section": "pressure", "text": "A close relationship with you helps your teenager cope with peer pressure.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "RCN": ["rcn-peer-influence"]}, "range": {"HSE": "no age given"}, "detail": {"RCN": "Staying connected helps your child feel they can come to you if they feel pressured."}},
  {"id": "P3", "section": "pressure", "text": "Acknowledge that peer pressure can be hard to resist.", "says": {"SST": ["sst-tf-god-mod-andre"], "HPB": ["hpb-peer-pressure-media"]}, "range": {"SST": "no age given", "HPB": "no age given"}},
  {"id": "P4", "section": "pressure", "text": "Help your teenager work out what they could say or do to say no when friends put pressure on them.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-talk-teen-drugs-alcohol"], "RCN": ["rcn-peer-influence", "rcn-risky-behaviour"], "NL": ["nji-jongere-risicogedrag"], "SST": ["sst-tf-indflydelse-alkoholvaner"], "HPB": ["hpb-peer-pressure-media", "hpb-teen-vaping-smoking", "hpb-mindsg-teen-cyber-wellness"], "KH": ["kidshealth-teens-talk-about-drugs"]}, "range": {"HSE": "no age given", "NL": "16 and over (Jongere)", "SST": "no age given"}, "detail": {"HSE": "About alcohol and drugs.", "AAP": "For example, ask how they might respond if someone at a party offers them a drink.", "RCN": "Ways to say no that let them save face.", "NL": "For 16 and 17-year-olds: think together about what your child could say to friends.", "SST": "About alcohol.", "KH": "Ways to say no to alcohol or other drugs without losing face with their friends."}},
  {"id": "P5", "section": "pressure", "text": "Agree a code word or message your teenager can use to ask you for help without losing face in front of friends.", "says": {"RCN": ["rcn-peer-influence", "rcn-going-out-independently-teens"], "KH": ["kidshealth-parenting-teens-parties"]}},
  {"id": "D1", "section": "what", "text": "Bullying is when someone hurts or upsets another person again and again, usually on purpose.", "says": {"AAP": ["aap-signs-of-bullying"], "RCN": ["rcn-behaviour-overview-teens"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "Unwanted, aggressive behaviour, repeated or likely to be repeated, with a real or perceived difference in power."}, "note": "1177 and the Netherlands Youth Institute say it is what the person on the receiving end experiences that counts: 1177 says it is bullying even if the other person says it was a joke."},
  {"id": "D2", "section": "what", "text": "Bullying can be physical, such as hitting, or verbal, such as name-calling or insults.", "says": {"AAP": ["aap-signs-of-bullying"], "RCN": ["rcn-behaviour-overview-teens"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "D2s", "section": "what", "text": "Leaving someone out on purpose can also be bullying.", "says": {"HSE": ["hse-cyberbullying"], "NL": ["nji-online-pesten"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "HPB": ["hpb-mindsg-teen-cyber-wellness"], "KH": ["kidshealth-bullying"]}, "range": {"HSE": "no age given", "NL": "no age given", "AEP": "no age given", "1177": "no age given"}, "detail": {"HPB": "For example, from an online group."}},
  {"id": "D3", "section": "what", "text": "Take bullying seriously: it is not just a normal part of growing up.", "says": {"HSE": ["hse-cyberbullying"], "RCN": ["rcn-behaviour-overview-teens"], "SST": ["sst-tf-bliver-mit-barn-mobbet"], "AEP": ["aep-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"HSE": "no age given", "SST": "no age given", "AEP": "no age given"}},
  {"id": "D4", "section": "what", "text": "Bullying can do serious harm.", "says": {"AAP": ["aap-signs-of-bullying", "aap-cyberbullying"], "NL": ["nji-online-pesten"], "SST": ["sst-tf-bliver-mit-barn-mobbet", "sst-tf-god-mod-andre"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "HPB": ["hpb-mindsg-teen-cyber-wellness"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "NL": "no age given", "SST": "no age given", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}, "detail": {"NL": "The harm can last a long time.", "SST": "The harm can last into adult life.", "1177": "The harm can last into adult life.", "UNICEF": "The harm can be long lasting."}},
  {"id": "S9", "section": "signs", "text": "Your teenager may not tell you they're being bullied, for example because they feel ashamed or frightened.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "NL": ["nji-mijn-kind-wordt-gepest"], "SST": ["sst-tf-bliver-mit-barn-mobbet"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"NHS": "no age given", "NL": "no age given", "SST": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "S1", "section": "signs", "text": "Not wanting to go to school can be a sign of bullying.", "says": {"AAP": ["aap-cyberbullying"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "S2", "section": "signs", "text": "Stomach aches or headaches can be a sign of bullying.", "says": {"AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "S5", "section": "signs", "text": "Sleeping badly or having nightmares can be a sign of bullying.", "says": {"AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "S10", "section": "signs", "text": "Changes in mood, such as seeming low, anxious or irritable, can be a sign of bullying.", "says": {"HSE": ["hse-cyberbullying"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"]}, "range": {"HSE": "no age given", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "S6", "section": "signs", "text": "Losing touch with friends, or avoiding other people, can be a sign of bullying.", "says": {"AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "Y14", "section": "bullied", "text": "If your teenager tells you they're being bullied, believe them and take it seriously.", "says": {"AEP": ["aep-bullying"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "Y1", "section": "bullied", "text": "Listen to your teenager and find out what has been happening.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "HSE": ["hse-cyberbullying"], "AAP": ["aap-cyberbullying"], "RCN": ["rcn-cyberbullying-helping"], "NL": ["nji-mijn-kind-wordt-gepest"], "SST": ["sst-tf-bliver-mit-barn-mobbet"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "NL": "no age given", "SST": "no age given", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "Y2", "section": "bullied", "text": "Stay calm, even if what you hear is upsetting.", "says": {"HSE": ["hse-cyberbullying"], "RCN": ["rcn-cyberbullying-helping"], "SST": ["sst-tf-bliver-mit-barn-mobbet"], "AEP": ["aep-ciberacoso-prevencion"], "UNICEF": ["unicef-bullying", "unicef-cyberbullying"], "KH": ["kidshealth-bullying"]}, "range": {"HSE": "no age given", "SST": "no age given", "AEP": "no age given", "UNICEF": "no age given"}, "detail": {"AEP": "Manage your own feelings, so you can support your child."}},
  {"id": "Y4", "section": "bullied", "text": "Tell your teenager it's not their fault.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "HSE": ["hse-cyberbullying"], "AAP": ["aap-signs-of-bullying"], "RCN": ["rcn-cyberbullying-helping"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying", "unicef-cyberbullying"], "KH": ["kidshealth-bullying"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "Y5", "section": "bullied", "text": "Tell your teenager they did the right thing in telling you.", "says": {"RCN": ["rcn-cyberbullying-helping"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"1177": "no age given", "UNICEF": "no age given"}},
  {"id": "Y6", "section": "bullied", "text": "Tell your teenager you will help.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "RCN": ["rcn-cyberbullying-helping"], "NL": ["nji-mijn-kind-wordt-gepest"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"NHS": "no age given", "NL": "no age given", "UNICEF": "no age given"}},
  {"id": "YR", "section": "bullied", "text": "Avoid rushing in to solve the problem yourself.", "says": {"RCN": ["rcn-cyberbullying-helping"], "NL": ["nji-mijn-kind-wordt-gepest"], "SST": ["sst-tf-bliver-mit-barn-mobbet"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"NL": "no age given", "SST": "no age given", "UNICEF": "no age given"}, "note": "1177 says it is important to try to resolve the situation as quickly as possible."},
  {"id": "Y12", "section": "bullied", "text": "Ask your teenager what they would like to do, and work out the next steps together.", "says": {"NHS": ["nhs-talk-to-your-teenager"], "RCN": ["rcn-cyberbullying-helping"], "NL": ["nji-mijn-kind-wordt-gepest"], "1177": ["se-1177-mobbning"], "KH": ["kidshealth-bullying"]}, "range": {"NHS": "no age given", "NL": "no age given", "1177": "no age given"}},
  {"id": "Y10", "section": "bullied", "text": "Encourage your teenager to tell a trusted adult.", "says": {"AAP": ["aap-signs-of-bullying", "aap-teen-media-smart-safe"], "RCN": ["rcn-cyberbullying-helping"], "AEP": ["aep-ciberacoso-prevencion"], "1177": ["se-1177-mobbning"], "HPB": ["hpb-mindsg-teen-cyber-wellness"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "AEP": "no age given", "1177": "no age given"}, "detail": {"RCN": "Another trusted adult, such as a family friend or GP, if they don't want to talk to you."}},
  {"id": "Y16", "section": "bullied", "text": "Show your love and support, for example by spending time together doing things your teenager enjoys.", "says": {"RCN": ["rcn-cyberbullying-helping"], "1177": ["se-1177-mobbning"]}, "range": {"1177": "no age given"}},
  {"id": "O1", "section": "online", "text": "Bullying can happen online, for example through messages, social media or games.", "says": {"HSE": ["hse-cyberbullying"], "AAP": ["aap-cyberbullying"], "RCN": ["rcn-behaviour-overview-teens"], "NL": ["nji-online-pesten"], "SST": ["sst-tf-bliver-mit-barn-mobbet"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "HPB": ["hpb-mindsg-teen-cyber-wellness"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"HSE": "no age given", "AAP": "no age given", "NL": "no age given", "SST": "no age given", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "O2", "section": "online", "text": "Online bullying can reach your teenager anywhere and at any time, even at home.", "says": {"AAP": ["aap-cyberbullying"], "NL": ["nji-online-pesten"], "HPB": ["hpb-mindsg-teen-cyber-wellness"], "UNICEF": ["unicef-bullying"]}, "range": {"AAP": "no age given", "NL": "no age given", "UNICEF": "no age given"}},
  {"id": "O3", "section": "online", "text": "Talk with your teenager about treating others with respect online.", "says": {"AAP": ["aap-cyberbullying", "aap-teen-media-smart-safe"], "RCN": ["rcn-cyberbullying-helping"], "HPB": ["hpb-mindsg-teen-cyber-wellness"], "UNICEF": ["unicef-bullying", "unicef-safe-online"]}, "range": {"AAP": "no age given", "UNICEF": "no age given"}, "detail": {"RCN": "Especially if you think your child is the one cyberbullying."}},
  {"id": "O4", "section": "online", "text": "Stay involved in your teenager's online life: know the apps they use and ask about their experiences.", "says": {"AAP": ["aap-cyberbullying"], "NL": ["nji-gaat-het-goed-met-mijn-puber"], "AEP": ["aep-ciberacoso-prevencion"], "UNICEF": ["unicef-bullying"]}, "range": {"AAP": "no age given", "AEP": "no age given", "UNICEF": "no age given"}, "note": "On reading messages, one body each: Denmark's Sundhedsstyrelsen says not to go into your child's messages, as it creates distance and distrust; the Spanish Paediatric Association's bullying page suggests checking your child's email and social media accounts."},
  {"id": "O9", "section": "online", "text": "Tell your teenager not to reply to bullying messages.", "says": {"HSE": ["hse-cyberbullying"], "RCN": ["rcn-cyberbullying-helping"], "NL": ["nji-mijn-kind-wordt-gepest"], "AEP": ["aep-ciberacoso-prevencion"], "HPB": ["hpb-mindsg-teen-cyber-wellness"]}, "range": {"HSE": "no age given", "NL": "no age given", "AEP": "no age given"}, "detail": {"RCN": "Responding or retaliating can make things worse."}},
  {"id": "O7", "section": "online", "text": "Block the person doing the bullying, and report it to the app or website.", "says": {"HSE": ["hse-cyberbullying"], "AAP": ["aap-cyberbullying"], "RCN": ["rcn-cyberbullying-helping"], "NL": ["nji-mijn-kind-wordt-gepest"], "1177": ["se-1177-mobbning"], "HPB": ["hpb-mindsg-teen-cyber-wellness"], "UNICEF": ["unicef-cyberbullying"], "KH": ["kidshealth-bullying"]}, "range": {"HSE": "no age given", "AAP": "no age given", "NL": "no age given", "1177": "no age given", "UNICEF": "no age given"}, "detail": {"HSE": "Show your child how to block them.", "AAP": "Report it.", "1177": "Block messages."}},
  {"id": "SC3", "section": "online", "text": "Keep evidence of the bullying, such as screenshots.", "says": {"HSE": ["hse-cyberbullying"], "AAP": ["aap-cyberbullying"], "RCN": ["rcn-cyberbullying-helping"], "AEP": ["aep-ciberacoso-prevencion"], "HPB": ["hpb-mindsg-teen-cyber-wellness"], "UNICEF": ["unicef-cyberbullying"], "KH": ["kidshealth-bullying"]}, "range": {"HSE": "no age given", "AAP": "no age given", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "O6", "section": "online", "text": "Don't take away your teenager's phone or internet because they were bullied: they may stop telling you about problems.", "says": {"AAP": ["aap-cyberbullying"], "RCN": ["rcn-cyberbullying-helping"], "UNICEF": ["unicef-teens-social-media-mh"]}, "range": {"AAP": "no age given", "UNICEF": "no age given"}, "detail": {"UNICEF": "Psychologists' advice on UNICEF's site: hear them out rather than take the device away."}},
  {"id": "SC1", "section": "school", "text": "If your teenager is being bullied by someone at school, tell the school and work with them to stop it.", "says": {"HSE": ["hse-cyberbullying"], "AAP": ["aap-cyberbullying"], "RCN": ["rcn-cyberbullying-helping"], "NL": ["nji-mijn-kind-wordt-gepest"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying", "unicef-cyberbullying"], "KH": ["kidshealth-bullying"]}, "range": {"HSE": "no age given", "AAP": "no age given", "NL": "no age given", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "SC1b", "section": "school", "text": "Involve your teenager in decisions about going to the school.", "says": {"RCN": ["rcn-cyberbullying-helping"], "NL": ["nji-mijn-kind-wordt-gepest"], "1177": ["se-1177-mobbning"]}, "range": {"NL": "no age given", "1177": "no age given"}},
  {"id": "SC6", "section": "school", "text": "Agree a plan with the school.", "says": {"HSE": ["hse-cyberbullying"], "1177": ["se-1177-mobbning"], "KH": ["kidshealth-bullying"]}, "range": {"HSE": "no age given", "1177": "no age given"}, "detail": {"HSE": "What action they will take and when, and when you will speak again.", "KH": "How the school will support your child and what action it will take."}},
  {"id": "B2", "section": "bullies", "text": "If your teenager bullies others, make clear that it is wrong.", "says": {"1177": ["se-1177-mobbning"], "HPB": ["hpb-mindsg-teen-cyber-wellness"], "KH": ["kidshealth-bullying"]}, "range": {"1177": "no age given"}, "detail": {"HPB": "About online bullying."}},
  {"id": "B12", "section": "bullies", "text": "Avoid shaming your teenager or calling them a bad person.", "says": {"SST": ["sst-tf-god-mod-andre"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"SST": "no age given", "UNICEF": "no age given"}},
  {"id": "B3", "section": "bullies", "text": "Try to find out why your teenager is bullying.", "says": {"SST": ["sst-tf-god-mod-andre"], "1177": ["se-1177-mobbning"], "HPB": ["hpb-mindsg-teen-cyber-wellness"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"SST": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "B9a", "section": "bullies", "text": "Teenagers who bully may be struggling themselves.", "says": {"AAP": ["aap-signs-of-bullying"], "SST": ["sst-tf-god-mod-andre"], "1177": ["se-1177-mobbning"]}, "range": {"AAP": "no age given", "SST": "no age given", "1177": "no age given"}},
  {"id": "B10", "section": "bullies", "text": "Some teenagers bully others to fit in with a group.", "says": {"SST": ["sst-tf-god-mod-andre"], "1177": ["se-1177-mobbning"], "HPB": ["hpb-mindsg-teen-cyber-wellness"], "UNICEF": ["unicef-bullying"]}, "range": {"SST": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "B6", "section": "bullies", "text": "Show respect in how you treat and talk about others: your teenager learns from you.", "says": {"AAP": ["aap-cyberbullying"], "RCN": ["rcn-communicating-teens"], "SST": ["sst-tf-god-mod-andre"], "UNICEF": ["unicef-bullying"]}, "range": {"AAP": "no age given", "SST": "no age given", "UNICEF": "no age given"}},
  {"id": "V1", "section": "bystander", "text": "Encourage your teenager to tell an adult if they see someone being bullied.", "says": {"AAP": ["aap-teen-media-smart-safe"], "AEP": ["aep-ciberacoso-prevencion"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "AEP": "no age given"}},
  {"id": "V4", "section": "bystander", "text": "Encourage your teenager to stand up for someone being bullied.", "says": {"1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying", "unicef-cyberbullying"]}, "range": {"1177": "no age given", "UNICEF": "no age given"}, "note": "Denmark's Sundhedsstyrelsen says peer pressure affects everyone and it takes courage to speak up."},
  {"id": "H2", "section": "help", "text": "If bullying is affecting your teenager, talk to their doctor or another professional.", "says": {"AAP": ["aap-cyberbullying"], "RCN": ["rcn-cyberbullying-helping"], "AEP": ["aep-bullying"], "HPB": ["hpb-mindsg-teen-cyber-wellness"], "UNICEF": ["unicef-cyberbullying"]}, "range": {"AAP": "no age given", "AEP": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "Ask your paediatrician about resources for bullying."}},
  {"id": "H3", "section": "help", "text": "If bullying involves threats or violence, you can report it to the police.", "says": {"AAP": ["aap-cyberbullying"], "RCN": ["rcn-cyberbullying-helping"], "NL": ["nji-mijn-kind-wordt-gepest"], "1177": ["se-1177-mobbning"], "HPB": ["hpb-mindsg-teen-cyber-wellness"], "KH": ["kidshealth-bullying"]}, "safety": true, "range": {"AAP": "no age given", "NL": "no age given", "1177": "no age given"}},
  {"id": "PY", "section": "help", "text": "Finding out your teenager is being bullied can be hard on you too: it can help to get support for yourself.", "says": {"AAP": ["aap-cyberbullying"], "SST": ["sst-tf-bliver-mit-barn-mobbet"], "1177": ["se-1177-mobbning"]}, "range": {"AAP": "no age given", "SST": "no age given", "1177": "no age given"}},
  {"id": "H4", "section": "help", "text": "If your teenager bullies others, a counsellor or other professional can help.", "says": {"AAP": ["aap-signs-of-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"]}, "range": {"AAP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Friends and peers at this age", intro: "What bodies describe as usual between the 13th and 18th birthdays. Ages are given where bodies agree for only part of that time." },
  { id: "knowing", theme: "friends", title: "Getting to know their friends" },
  { id: "pressure", theme: "friends", title: "Peer pressure and saying no" },
  { id: "what", theme: "friends", title: "What bullying is" },
  { id: "signs", theme: "friends", title: "Signs your teenager is being bullied", intro: "Some of these signs can have other causes." },
  { id: "bullied", theme: "friends", title: "If your teenager is being bullied" },
  { id: "online", theme: "friends", title: "Bullying online", intro: "Online safety in general is under Screens." },
  { id: "school", theme: "friends", title: "Working with the school" },
  { id: "bullies", theme: "friends", title: "If your teenager bullies others" },
  { id: "bystander", theme: "friends", title: "Standing up for others" },
  { id: "help", theme: "help", title: "Friends and bullying" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 13–17 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "friends", title: "Friends, peer pressure and bullying", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [156, 216];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N1": {"AAP": [[180, 216]], "RCN": [[108, 228]], "NL": [[192, 264]], "AEP": [null], "HPB": [null], "KH": [[156, 228]]},
  "N2": {"AAP": [[144, 216]], "RCN": [[108, 228]], "NL": [[192, 264]], "KH": [[156, 228]]},
  "N3": {"NHS": [null], "AAP": [[144, 216], [156, 168], [168, 216]], "RCN": [[108, 228]], "NL": [[192, 264]], "SST": [null], "HPB": [[84, 228], null]},
  "N4": {"RCN": [[108, 228]], "HPB": [null]},
  "N5": {"AAP": [[156, 168]], "CPS": [null], "RCN": [[108, 228]], "SST": [null], "HPB": [null]},
  "G1": {"HSE": [null], "AAP": [[144, 216]], "RCN": [[108, 228]], "SST": [null], "AEP": [null], "HPB": [null], "KH": [[156, 228]]},
  "G2": {"RCN": [[108, 228], [132, 228]], "AEP": [null], "HPB": [null], "KH": [[156, 228]]},
  "G3": {"AAP": [[144, 216]], "RCN": [[132, 228]], "KH": [[156, 228]]},
  "G3b": {"AAP": [null], "SST": [null], "1177": [null]},
  "G4": {"AAP": [[180, 216]], "RCN": [[108, 228]], "HPB": [null], "KH": [[156, 228]]},
  "G5": {"RCN": [[108, 228]], "HPB": [null]},
  "G7": {"RCN": [[108, 228], [132, 228]], "HPB": [null], "UNICEF": [null]},
  "G8": {"RCN": [[108, 228]], "HPB": [null]},
  "P1": {"RCN": [[108, 228]], "HPB": [null]},
  "P2": {"HSE": [null], "RCN": [[108, 228]]},
  "P3": {"SST": [null], "HPB": [null]},
  "P4": {"HSE": [null], "AAP": [[144, 216]], "RCN": [[108, 228], [132, 228]], "NL": [[192, 264]], "SST": [null], "HPB": [[84, 228], null], "KH": [[156, 228]]},
  "P5": {"RCN": [[108, 228], [144, 228]], "KH": [[156, 228]]},
  "D1": {"AAP": [null], "RCN": [[108, 228]], "UNICEF": [null], "KH": [[0, 216]]},
  "D2": {"AAP": [null], "RCN": [[108, 228]], "AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "D2s": {"HSE": [null], "NL": [null], "AEP": [null], "1177": [null], "HPB": [[84, 228]], "KH": [[0, 216]]},
  "D3": {"HSE": [null], "RCN": [[108, 228]], "SST": [null], "AEP": [null], "KH": [[0, 216]]},
  "D4": {"AAP": [null], "NL": [null], "SST": [null], "AEP": [null], "1177": [null], "HPB": [[84, 228]], "UNICEF": [null], "KH": [[0, 216]]},
  "S9": {"NHS": [null], "NL": [null], "SST": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "S1": {"AAP": [null], "AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "S2": {"AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "S5": {"AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "S10": {"HSE": [null], "AEP": [null], "1177": [null], "UNICEF": [null]},
  "S6": {"AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "Y14": {"AEP": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "Y1": {"NHS": [null], "HSE": [null], "AAP": [null], "RCN": [[96, 228]], "NL": [null], "SST": [null], "AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "Y2": {"HSE": [null], "RCN": [[96, 228]], "SST": [null], "AEP": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "Y4": {"NHS": [null], "HSE": [null], "AAP": [null], "RCN": [[96, 228]], "AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "Y5": {"RCN": [[96, 228]], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "Y6": {"NHS": [null], "RCN": [[96, 228]], "NL": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "YR": {"RCN": [[96, 228]], "NL": [null], "SST": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "Y12": {"NHS": [null], "RCN": [[96, 228]], "NL": [null], "1177": [null], "KH": [[0, 216]]},
  "Y10": {"AAP": [null], "RCN": [[96, 228]], "AEP": [null], "1177": [null], "HPB": [[84, 228]], "KH": [[0, 216]]},
  "Y16": {"RCN": [[96, 228]], "1177": [null]},
  "O1": {"HSE": [null], "AAP": [null], "RCN": [[108, 228]], "NL": [null], "SST": [null], "AEP": [null], "1177": [null], "HPB": [[84, 228]], "UNICEF": [null], "KH": [[0, 216]]},
  "O2": {"AAP": [null], "NL": [null], "HPB": [[84, 228]], "UNICEF": [null]},
  "O3": {"AAP": [null], "RCN": [[96, 228]], "HPB": [[84, 228]], "UNICEF": [null]},
  "O4": {"AAP": [null], "NL": [[144, 216]], "AEP": [null], "UNICEF": [null]},
  "O9": {"HSE": [null], "RCN": [[96, 228]], "NL": [null], "AEP": [null], "HPB": [[84, 228]]},
  "O7": {"HSE": [null], "AAP": [null], "RCN": [[96, 228]], "NL": [null], "1177": [null], "HPB": [[84, 228]], "UNICEF": [null], "KH": [[0, 216]]},
  "SC3": {"HSE": [null], "AAP": [null], "RCN": [[96, 228]], "AEP": [null], "HPB": [[84, 228]], "UNICEF": [null], "KH": [[0, 216]]},
  "O6": {"AAP": [null], "RCN": [[96, 228]], "UNICEF": [null]},
  "SC1": {"HSE": [null], "AAP": [null], "RCN": [[96, 228]], "NL": [null], "AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "SC1b": {"RCN": [[96, 228]], "NL": [null], "1177": [null]},
  "SC6": {"HSE": [null], "1177": [null], "KH": [[0, 216]]},
  "B2": {"1177": [null], "HPB": [[84, 228]], "KH": [[0, 216]]},
  "B12": {"SST": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "B3": {"SST": [null], "1177": [null], "HPB": [[84, 228]], "UNICEF": [null], "KH": [[0, 216]]},
  "B9a": {"AAP": [null], "SST": [null], "1177": [null]},
  "B10": {"SST": [null], "1177": [null], "HPB": [[84, 228]], "UNICEF": [null]},
  "B6": {"AAP": [null], "RCN": [[108, 228]], "SST": [null], "UNICEF": [null]},
  "V1": {"AAP": [null], "AEP": [null], "KH": [[0, 216]]},
  "V4": {"1177": [null], "UNICEF": [[168, 228], null]},
  "H2": {"AAP": [null], "RCN": [[96, 228]], "AEP": [null], "HPB": [[84, 228]], "UNICEF": [null]},
  "H3": {"AAP": [null], "RCN": [[96, 228]], "NL": [null], "1177": [null], "HPB": [[84, 228]], "KH": [[0, 216]]},
  "PY": {"AAP": [null], "SST": [null], "1177": [null]},
  "H4": {"AAP": [null], "1177": [null], "UNICEF": [null]},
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
  { ref: "aap-signs-of-bullying", body: "AAP", flag: "last Updated 1/22/2016: older than 10 years" },
  { ref: "nji-mijn-kind-wordt-gepest", body: "NL", flag: "no date shown" },
  { ref: "nji-online-pesten", body: "NL", flag: "no date shown" },
  { ref: "nji-gaat-het-goed-met-mijn-puber", body: "NL", flag: "no date shown" },
  { ref: "nji-jongere-stress-groepsdruk", body: "NL", flag: "no date shown" },
  { ref: "nji-jongere-vrienden-relaties", body: "NL", flag: "no date shown" },
  { ref: "nji-jongere-risicogedrag", body: "NL", flag: "no date shown" },
  { ref: "aep-bullying", body: "AEP", flag: "no date shown" },
  { ref: "aep-ciberacoso-prevencion", body: "AEP", flag: "no date shown" },
  { ref: "aep-prevenir-alcohol-adolescentes", body: "AEP", flag: "no date shown" },
  { ref: "aep-padres-adolescentes-relacion", body: "AEP", flag: "no date shown" },
  { ref: "unicef-bullying", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-safe-online", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-cyberbullying", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-teens-social-media-mh", body: "UNICEF", flag: "no date shown" },
  { ref: "hpb-mindsg-teen-cyber-wellness", body: "HPB", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 19 Dec 2026; ledgers: project files parenting/13-18y/saved-A.tsv to saved-D.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
