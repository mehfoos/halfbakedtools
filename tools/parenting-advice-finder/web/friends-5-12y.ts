// Friends and bullying, 5–12 years (fifth to 13th birthday): what public health and professional bodies advise
// parents about making and keeping friends, falling out, peer pressure, bullying (what it is, signs, what to do, the
// school, if your child bullies others, standing up for others, online bullying) and when to get help.
// First pass, 13 Dec 2026, by Claude (Opus 5.5, high effort), under the owner's delegation of judgement calls (13 Dec
// 2026). On the 5–12 years page (web/age-5-12y.ts).
// Independent check by a separate session (Opus 5.5, 13 Dec 2026; checks/friends-5-12y-independent-check.md), applied
// the same day:
// F1 applied: F3 adds the NJi; Widely agreed, whole band. F2 applied: SC4 adds 1177, drops the AAP's peers line;
// Widely agreed, whole band, "take it further". F3 applied: B14 adds Raising Children Network; Widely agreed.
// F4 applied (CALLS.md 1): Brazil's violence section is out; Brazil counts on N1 only.
// F5 applied: S4, S7 and Y0 shown (3 bodies each; KidsHealth NZ's "step in if severe or ongoing" not counted on Y0).
// F6 applied: H3 adds 1177; M3 adds the AEP, KidsHealth NZ and Raising Children Network's 6-11 page; N1 and N4 add the
// AEP (N4 still 6 to 12 years). F7 applied: 1177 8-9 off M3. F8 applied: AAP peers line off Y6; AAP bystander line
// off O7 (details for the AAP and 1177); RCN's "tell your child" line off SC6 (now SC1's detail); HPB off M4 (the AEP's
// team-sports line added); AEP off O3. F9 applied: N1 1177 5-6 adds a sentence. F10 applied: D1 says "usually on
// purpose", with a note for Raising Children Network and 1177. F11 to F13 applied (D4 NJi, P0 1177, N3 RCN 6-11).
// Every tick was matched by program to the owner's copy; the
// exact words are in the project file parenting/5-12y/friends-5-12y-first-pass-quotes.md. This file is generated:
// change parenting/5-12y/scripts/build_friends.py and friends_ev.py (project files), not this file.
// Bodies: the AAP, Raising Children Network, the Netherlands Youth Institute, the Spanish Paediatric Association,
// 1177, Brazil's handbook, UNICEF, Singapore's HPB and KidsHealth NZ (its own sentences only).
// Online safety in general is the screens topic's; mental health is a signpost only.
// Age rule for this band (brief, 13 Dec 2026): a page counts if its range covers all of 5–12, starts inside the band
// and runs to the 13th birthday or later, or lies wholly inside it; not if it starts before the fifth birthday and
// ends inside the band. "a to b years" = [12a, 12(b+1)) months. A page with no age counts as "no age given"; a section
// with its own age heading takes that heading's range. Safeguard for wide bands (owner's decision, 6 Dec 2026):
// SPANS, NOT_COUNTED and AGE_STATED, checked by the test. Raising Children Network's friendship pages are for 5-8
// years and its bullying pages for 5-11, so several points state an age.
// Calls (for ../DECISIONS.md; detail in the quotes file): a new theme "friends" (added to themes.ts with this page); UNICEF's
// cyberbullying interview with an outside academic is not counted; the AAP's 2009 shyness page is not used; SC1's
// note gives the AAP's, the NJi's and Raising Children Network's views on when and how to involve the school (one body
// each, so not "Bodies differ"). H3 is safety-related. 1177's bullying page isn't counted on D1 (repeated, but not
// said to be deliberate; it is in D1's note). Brazil's violence section has no age heading of its own: out of the band
// (CALLS.md 1).
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "AAP" | "RCN" | "NL" | "AEP" | "1177" | "BR" | "HPB"
  | "UNICEF" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-bullying", "aap-cyberbullying", "aap-problems-with-peers", "aap-back-to-school"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-supporting-friendships", "rcn-friends-faqs", "rcn-school-bullying-helping", "rcn-your-child-bullying", "rcn-school-age-behaviour", "rcn-connecting-school-age", "rcn-screen-time-6-11"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-kind-6-12-vriendschap-anderen", "nji-kind-6-12-vriendschap-groep", "nji-kind-10-12-media", "nji-mijn-kind-wordt-gepest", "nji-mijn-kind-pest", "nji-kind-doen-bij-pesten", "nji-kinderen-pesten-elkaar"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-bullying", "aep-ciberacoso-prevencion", "aep-6-11-colegio", "aep-6-11-desarrollo"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar", "se-1177-mobbning"] },
  { code: "BR", name: "Ministry of Health (Ministério da Saúde)", country: "Brazil", refs: ["br-caderneta-crianca-7ed"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-14-ways-mental-wellbeing", "hpb-building-resilience"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-bullying", "unicef-talk-school-bullying", "unicef-mh-conversation-6-10"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-bullying", "kidshealth-screen-time-tips"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "AEP", "1177", "BR"];

export type Section = "normal" | "making" | "fallingout" | "what" | "signs" | "bullied" | "school" | "bullies" | "bystander" | "online" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/5-12y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N1", "section": "normal", "text": "Friends become more and more important as children grow.", "says": {"RCN": ["rcn-connecting-school-age"], "NL": ["nji-kind-6-12-vriendschap-anderen", "nji-kind-6-12-vriendschap-groep", "nji-kind-10-12-media"], "AEP": ["aep-6-11-desarrollo"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "BR": ["br-caderneta-crianca-7ed"], "UNICEF": ["unicef-mh-conversation-6-10"]}, "range": {"RCN": "5-8 years", "NL": "6-12 jaar", "AEP": "6 a 11 años", "1177": "5-6 år; 8-9 år; 10-12 år", "BR": "6 a 9 anos", "UNICEF": "6–10 years"}},
  {"id": "N3", "section": "normal", "text": "Playing with friends helps children learn to get on with others and sort out disagreements (agreed for 6 to 12 years).", "says": {"RCN": ["rcn-supporting-friendships", "rcn-screen-time-6-11"], "NL": ["nji-kind-6-12-vriendschap-anderen"], "1177": ["se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"]}, "range": {"RCN": "5-8 years; 6-11 years", "NL": "6-12 jaar", "1177": "6-7 år; 8-9 år; 10-12 år"}},
  {"id": "N4", "section": "normal", "text": "Even as friends matter more, you are still important to your child (agreed for 6 to 12 years).", "says": {"RCN": ["rcn-supporting-friendships"], "NL": ["nji-kind-6-12-vriendschap-anderen"], "AEP": ["aep-6-11-desarrollo"], "1177": ["se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"]}, "range": {"RCN": "5-8 years", "NL": "6-12 jaar", "AEP": "6 a 11 años", "1177": "8-9 år; 10-12 år"}, "detail": {"NL": "You are still your child's most important example."}},
  {"id": "P0", "section": "normal", "text": "As children grow, what their friends think, and the pressure to fit in, matter more to them (agreed for 6 to 12 years).", "says": {"NL": ["nji-kind-6-12-vriendschap-anderen"], "1177": ["se-1177-utveckling-10-12-ar"], "UNICEF": ["unicef-mh-conversation-6-10"]}, "range": {"NL": "6-12 jaar", "1177": "10-12 år", "UNICEF": "6–10 years"}},
  {"id": "F1", "section": "normal", "text": "Disagreements and falling out with friends are common.", "says": {"AAP": ["aap-problems-with-peers"], "RCN": ["rcn-friends-faqs", "rcn-school-age-behaviour"], "NL": ["nji-kind-6-12-vriendschap-groep"], "1177": ["se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"]}, "range": {"RCN": "5-8 years", "NL": "6-12 jaar", "1177": "8-9 år; 10-12 år"}, "detail": {"RCN": "Children usually sort them out quite quickly.", "1177": "At 8 to 9, children can fall out and make up again just as fast."}},
  {"id": "F2", "section": "normal", "text": "Most children feel left out, or say no-one likes them, at some point (agreed for 5 to 8 years).", "says": {"AAP": ["aap-problems-with-peers"], "RCN": ["rcn-supporting-friendships", "rcn-friends-faqs"]}, "range": {"RCN": "5-8 years"}},
  {"id": "M2", "section": "making", "text": "Talk with your child about their friends, and show interest in what they do together.", "says": {"RCN": ["rcn-supporting-friendships"], "NL": ["nji-kind-6-12-vriendschap-anderen"], "1177": ["se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "HPB": ["hpb-14-ways-mental-wellbeing"], "UNICEF": ["unicef-mh-conversation-6-10"]}, "range": {"RCN": "5-8 years", "NL": "6-12 jaar", "1177": "8-9 år; 10-12 år", "HPB": "no age given", "UNICEF": "6–10 years"}},
  {"id": "M3", "section": "making", "text": "Help your child have friends over to play.", "says": {"RCN": ["rcn-supporting-friendships", "rcn-friends-faqs", "rcn-school-age-behaviour", "rcn-screen-time-6-11"], "NL": ["nji-kind-6-12-vriendschap-anderen"], "AEP": ["aep-6-11-colegio"], "HPB": ["hpb-14-ways-mental-wellbeing", "hpb-building-resilience"], "KH": ["kidshealth-screen-time-tips"]}, "range": {"RCN": "5-8 years; 6-11 years", "NL": "6-12 jaar", "AEP": "6 a 11 años", "HPB": "no age given"}},
  {"id": "M4", "section": "making", "text": "Activities outside school, such as sport or clubs, help your child make friends who share their interests.", "says": {"AAP": ["aap-bullying"], "RCN": ["rcn-supporting-friendships", "rcn-friends-faqs"], "NL": ["nji-kind-6-12-vriendschap-anderen"], "AEP": ["aep-6-11-colegio"], "UNICEF": ["unicef-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-8 years", "NL": "6-12 jaar", "AEP": "6 a 11 años", "UNICEF": "no age given"}, "detail": {"AEP": "Team sports in particular help children get on with others their age."}},
  {"id": "F3", "section": "fallingout", "text": "When your child has a problem with friends, talk it through and help them think of ways to sort it out.", "says": {"AAP": ["aap-problems-with-peers"], "RCN": ["rcn-friends-faqs"], "NL": ["nji-kind-6-12-vriendschap-groep", "nji-kind-6-12-vriendschap-anderen"]}, "range": {"RCN": "5-8 years", "NL": "6-12 jaar"}},
  {"id": "F5", "section": "fallingout", "text": "If your child keeps having problems with friends, talk to their teacher.", "says": {"AAP": ["aap-problems-with-peers"], "RCN": ["rcn-supporting-friendships", "rcn-friends-faqs"], "NL": ["nji-kind-6-12-vriendschap-groep"]}, "range": {"RCN": "5-8 years", "NL": "6-12 jaar"}},
  {"id": "D1", "section": "what", "text": "Bullying is when a child hurts or upsets another child again and again, usually on purpose.", "says": {"AAP": ["aap-back-to-school"], "RCN": ["rcn-your-child-bullying"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "UNICEF": "no age given"}, "detail": {"AAP": "When one child picks on another child repeatedly."}, "note": "Raising Children Network says not all bullying is deliberate: some children bully without realising the harm they cause. 1177 says it is the person it happens to who decides whether it is bullying, even if the other child says it was a joke."},
  {"id": "D2", "section": "what", "text": "Bullying can be physical, such as hitting or pushing, or verbal, such as name-calling or insults.", "says": {"AAP": ["aap-bullying", "aap-back-to-school"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "D2s", "section": "what", "text": "Leaving a child out on purpose, again and again, can also be bullying.", "says": {"AAP": ["aap-bullying"], "NL": ["nji-kind-6-12-vriendschap-groep", "nji-kind-doen-bij-pesten"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "NL": "no age given", "AEP": "no age given", "1177": "no age given"}},
  {"id": "D6", "section": "what", "text": "Children who seem different in some way are more likely to be bullied.", "says": {"AAP": ["aap-bullying"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "UNICEF": "no age given"}},
  {"id": "D3", "section": "what", "text": "Bullying is not just a normal part of growing up: take it seriously.", "says": {"AAP": ["aap-bullying", "aap-back-to-school"], "RCN": ["rcn-school-bullying-helping", "rcn-your-child-bullying"], "AEP": ["aep-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "AEP": "no age given"}},
  {"id": "D4", "section": "what", "text": "Bullying can do lasting harm.", "says": {"AAP": ["aap-bullying", "aap-cyberbullying"], "RCN": ["rcn-your-child-bullying"], "NL": ["nji-kind-doen-bij-pesten", "nji-kind-6-12-vriendschap-groep"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "no age given", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}, "note": "Raising Children Network, the American Academy of Pediatrics, the Netherlands Youth Institute and the Spanish Paediatric Association say bullying harms the children who bully, as well as the children who are bullied."},
  {"id": "S9", "section": "signs", "text": "Your child may not tell you they're being bullied, for example because they feel ashamed or frightened.", "says": {"AAP": ["aap-bullying"], "NL": ["nji-mijn-kind-wordt-gepest"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "NL": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "S1", "section": "signs", "text": "Not wanting to go to school can be a sign of bullying.", "says": {"AAP": ["aap-bullying"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "S2", "section": "signs", "text": "Stomach aches or headaches can be a sign of bullying.", "says": {"AAP": ["aap-bullying"], "AEP": ["aep-bullying"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "S5", "section": "signs", "text": "Sleeping badly or having nightmares can be a sign of bullying.", "says": {"AAP": ["aap-bullying"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "S3", "section": "signs", "text": "Bruises or other injuries your child can't explain can be a sign of bullying.", "says": {"AAP": ["aap-bullying"], "AEP": ["aep-bullying"], "UNICEF": ["unicef-bullying"]}, "range": {"AAP": "no age given", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "S10", "section": "signs", "text": "Seeming low or anxious can be a sign of bullying.", "says": {"AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"]}, "range": {"AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "S6", "section": "signs", "text": "Losing touch with friends, or keeping away from other children, can be a sign of bullying.", "says": {"AAP": ["aap-bullying"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "S4", "section": "signs", "text": "Belongings that go missing or come home damaged can be a sign of bullying.", "says": {"AAP": ["aap-bullying"], "AEP": ["aep-6-11-colegio"], "UNICEF": ["unicef-bullying"]}, "range": {"AAP": "no age given", "AEP": "6 a 11 años", "UNICEF": "no age given"}},
  {"id": "S7", "section": "signs", "text": "Changes in eating, such as a poorer appetite, can be a sign of bullying.", "says": {"AAP": ["aap-bullying"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"]}, "range": {"AAP": "no age given", "AEP": "no age given", "1177": "no age given"}},
  {"id": "Y0", "section": "bullied", "text": "If your child is being bullied, act quickly.", "says": {"RCN": ["rcn-school-bullying-helping"], "NL": ["nji-kind-6-12-vriendschap-anderen"], "1177": ["se-1177-mobbning"]}, "range": {"RCN": "5-11 years", "NL": "6-12 jaar", "1177": "no age given"}},
  {"id": "Y14", "section": "bullied", "text": "If your child tells you they're being bullied, believe them and take it seriously.", "says": {"AEP": ["aep-bullying"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "Y1", "section": "bullied", "text": "Listen to your child and find out what has been happening.", "says": {"AAP": ["aap-bullying", "aap-cyberbullying"], "RCN": ["rcn-school-bullying-helping"], "NL": ["nji-mijn-kind-wordt-gepest"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "no age given", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "Y2", "section": "bullied", "text": "Stay calm, even if what you hear is upsetting.", "says": {"RCN": ["rcn-school-bullying-helping"], "AEP": ["aep-ciberacoso-prevencion"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"RCN": "5-11 years", "AEP": "no age given", "UNICEF": "no age given"}, "detail": {"AEP": "Manage your own feelings, so you can support your child."}},
  {"id": "Y3", "section": "bullied", "text": "Acknowledge your child's feelings.", "says": {"AAP": ["aap-bullying", "aap-back-to-school"], "RCN": ["rcn-school-bullying-helping"], "NL": ["nji-mijn-kind-wordt-gepest"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "no age given"}},
  {"id": "Y4", "section": "bullied", "text": "Tell your child it's not their fault.", "says": {"RCN": ["rcn-school-bullying-helping"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"RCN": "5-11 years", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "Y5", "section": "bullied", "text": "Tell your child they did the right thing in telling you.", "says": {"RCN": ["rcn-school-bullying-helping"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"RCN": "5-11 years", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "Y6", "section": "bullied", "text": "Tell your child you will help.", "says": {"AAP": ["aap-bullying"], "RCN": ["rcn-school-bullying-helping"], "NL": ["nji-mijn-kind-wordt-gepest"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "no age given", "UNICEF": "no age given"}},
  {"id": "Y12", "section": "bullied", "text": "Ask your child what they'd like to do, and work out the next steps together.", "says": {"NL": ["nji-mijn-kind-wordt-gepest"], "1177": ["se-1177-mobbning"], "KH": ["kidshealth-bullying"]}, "range": {"NL": "no age given", "1177": "no age given"}},
  {"id": "Y8", "section": "bullied", "text": "Teach your child to tell the child bullying them, firmly, to stop.", "says": {"AAP": ["aap-bullying", "aap-back-to-school"], "RCN": ["rcn-school-bullying-helping"], "NL": ["nji-kind-doen-bij-pesten"], "1177": ["se-1177-mobbning"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "no age given", "1177": "no age given"}},
  {"id": "Y10", "section": "bullied", "text": "Teach your child to tell a teacher or another trusted adult.", "says": {"AAP": ["aap-bullying", "aap-back-to-school"], "RCN": ["rcn-school-bullying-helping"], "NL": ["nji-kind-doen-bij-pesten"], "1177": ["se-1177-mobbning"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "no age given", "1177": "no age given"}, "detail": {"KH": "And to keep asking for help if the bullying doesn't stop."}},
  {"id": "SC1", "section": "school", "text": "If your child is being bullied at school, tell the school and work with them to stop it.", "says": {"AAP": ["aap-back-to-school"], "RCN": ["rcn-school-age-behaviour", "rcn-school-bullying-helping"], "NL": ["nji-mijn-kind-wordt-gepest"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "no age given", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}, "detail": {"RCN": "As quickly as you can, and tell your child you'll be talking to the teacher."}, "note": "On timing and your child's wishes: the American Academy of Pediatrics' main bullying page suggests first helping your child feel more able to handle it, and going to school leaders if the bullying doesn't stop; the Netherlands Youth Institute says to talk to the school in agreement with your child; Raising Children Network says you're the best person to decide, even if that means involving the teacher against your child's wishes."},
  {"id": "SC6", "section": "school", "text": "Agree a plan with the school.", "says": {"RCN": ["rcn-school-bullying-helping"], "1177": ["se-1177-mobbning"], "KH": ["kidshealth-bullying"]}, "range": {"RCN": "5-11 years", "1177": "no age given"}, "detail": {"RCN": "Including when the school will get back to you.", "KH": "How the school will support your child and what action it will take."}},
  {"id": "SC3", "section": "school", "text": "Keep a record of what happened and when, including screenshots of anything online.", "says": {"AAP": ["aap-cyberbullying"], "RCN": ["rcn-school-bullying-helping"], "AEP": ["aep-ciberacoso-prevencion"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "AEP": "no age given"}},
  {"id": "SC4", "section": "school", "text": "If the bullying doesn't stop, take it further, for example to the head teacher or principal.", "says": {"AAP": ["aap-bullying"], "RCN": ["rcn-school-bullying-helping"], "1177": ["se-1177-mobbning"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "1177": "no age given"}, "detail": {"1177": "A complaint to Sweden's Schools Inspectorate."}},
  {"id": "B2", "section": "bullies", "text": "If your child bullies others, make sure they know what bullying is and that it's not OK.", "says": {"AAP": ["aap-bullying", "aap-back-to-school"], "RCN": ["rcn-your-child-bullying"], "NL": ["nji-mijn-kind-pest"], "1177": ["se-1177-mobbning"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "no age given", "1177": "no age given"}},
  {"id": "B12", "section": "bullies", "text": "Make clear it's the behaviour that's wrong, not your child as a person.", "says": {"NL": ["nji-mijn-kind-pest"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"NL": "no age given", "UNICEF": "no age given"}},
  {"id": "B3", "section": "bullies", "text": "Try to find out why your child is bullying.", "says": {"AAP": ["aap-bullying"], "RCN": ["rcn-your-child-bullying"], "NL": ["nji-mijn-kind-pest"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "B4", "section": "bullies", "text": "Help your child think about how the other child feels.", "says": {"AAP": ["aap-back-to-school"], "RCN": ["rcn-your-child-bullying"], "NL": ["nji-kinderen-pesten-elkaar"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "no age given", "UNICEF": "no age given"}},
  {"id": "B14", "section": "bullies", "text": "Help your child find better ways to react when they're upset or frustrated.", "says": {"RCN": ["rcn-your-child-bullying"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"RCN": "5-11 years", "UNICEF": "no age given"}},
  {"id": "B6", "section": "bullies", "text": "Show your child kind and respectful behaviour in how you treat others.", "says": {"AAP": ["aap-bullying", "aap-back-to-school"], "RCN": ["rcn-your-child-bullying"], "NL": ["nji-mijn-kind-pest"], "UNICEF": ["unicef-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "no age given", "UNICEF": "no age given"}},
  {"id": "B7", "section": "bullies", "text": "Notice and praise your child when they are kind to others.", "says": {"AAP": ["aap-bullying", "aap-back-to-school"], "RCN": ["rcn-your-child-bullying"], "NL": ["nji-kinderen-pesten-elkaar"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "no age given"}},
  {"id": "B8", "section": "bullies", "text": "Work with the school to stop your child bullying.", "says": {"AAP": ["aap-back-to-school"], "RCN": ["rcn-your-child-bullying"], "NL": ["nji-mijn-kind-pest"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-talk-school-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "B9", "section": "bullies", "text": "Children who are bullied sometimes bully others.", "says": {"AAP": ["aap-bullying"], "RCN": ["rcn-your-child-bullying"], "NL": ["nji-mijn-kind-pest"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "V1", "section": "bystander", "text": "Encourage your child to tell an adult if they see someone being bullied.", "says": {"AAP": ["aap-bullying", "aap-back-to-school"], "NL": ["nji-kind-doen-bij-pesten"], "AEP": ["aep-ciberacoso-prevencion"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "NL": "no age given", "AEP": "no age given"}},
  {"id": "V4", "section": "bystander", "text": "Encourage your child to tell children who are bullying to stop, if they can.", "says": {"AAP": ["aap-bullying", "aap-back-to-school"], "NL": ["nji-kind-doen-bij-pesten"], "UNICEF": ["unicef-bullying"]}, "range": {"AAP": "no age given", "NL": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "For example by saying \"Stop!\" and helping the child walk away, or joining with others.", "NL": "Standing up to the child bullying isn't always easy: find the way of responding that suits your child."}},
  {"id": "V2", "section": "bystander", "text": "Encourage your child to support children who are bullied, for example by including them.", "says": {"AAP": ["aap-bullying", "aap-back-to-school"], "NL": ["nji-kind-doen-bij-pesten"], "UNICEF": ["unicef-bullying"]}, "range": {"AAP": "no age given", "NL": "no age given", "UNICEF": "no age given"}},
  {"id": "O1", "section": "online", "text": "Bullying can happen online, for example through messages, social media or games.", "says": {"AAP": ["aap-bullying", "aap-cyberbullying"], "NL": ["nji-kind-doen-bij-pesten"], "AEP": ["aep-bullying"], "1177": ["se-1177-mobbning"], "UNICEF": ["unicef-bullying"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "NL": "no age given", "AEP": "no age given", "1177": "no age given", "UNICEF": "no age given"}},
  {"id": "O3", "section": "online", "text": "Talk with your child about being kind and respectful online.", "says": {"AAP": ["aap-cyberbullying"], "1177": ["se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "UNICEF": ["unicef-bullying"]}, "range": {"AAP": "no age given", "1177": "8-9 år; 10-12 år", "UNICEF": "no age given"}},
  {"id": "O4", "section": "online", "text": "Stay involved in your child's online life: know the apps they use and ask about their messages and chats.", "says": {"AAP": ["aap-back-to-school", "aap-cyberbullying"], "AEP": ["aep-bullying", "aep-ciberacoso-prevencion"], "1177": ["se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "UNICEF": ["unicef-bullying"]}, "range": {"AAP": "no age given", "AEP": "no age given", "1177": "8-9 år; 10-12 år", "UNICEF": "no age given"}},
  {"id": "O9", "section": "online", "text": "Tell your child not to reply to bullying messages.", "says": {"NL": ["nji-mijn-kind-wordt-gepest"], "AEP": ["aep-ciberacoso-prevencion"]}, "range": {"NL": "no age given", "AEP": "no age given"}},
  {"id": "O7", "section": "online", "text": "Block the person doing the bullying, and report it to the app or website.", "says": {"AAP": ["aap-cyberbullying"], "NL": ["nji-mijn-kind-wordt-gepest", "nji-kind-doen-bij-pesten"], "1177": ["se-1177-mobbning"], "KH": ["kidshealth-bullying"]}, "range": {"AAP": "no age given", "NL": "no age given", "1177": "no age given"}, "detail": {"AAP": "Report it.", "1177": "Block messages."}},
  {"id": "H1", "section": "help", "text": "If your child keeps having trouble with friends, you can talk to a professional, such as your child's doctor or a school counsellor (agreed for 5 to 8 years).", "says": {"AAP": ["aap-problems-with-peers"], "RCN": ["rcn-friends-faqs"]}, "range": {"RCN": "5-8 years"}},
  {"id": "H2", "section": "help", "text": "If bullying is affecting your child, talk to your child's doctor or a school counsellor.", "says": {"AAP": ["aap-bullying", "aap-cyberbullying"], "RCN": ["rcn-school-bullying-helping"], "AEP": ["aep-bullying"], "UNICEF": ["unicef-talk-school-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "PY", "section": "help", "text": "Finding out your child is involved in bullying can be hard on you too: it can help to talk to someone.", "says": {"AAP": ["aap-cyberbullying"], "NL": ["nji-mijn-kind-pest"], "1177": ["se-1177-mobbning"]}, "range": {"AAP": "no age given", "NL": "no age given", "1177": "no age given"}},
  {"id": "H3", "section": "help", "text": "If bullying involves violence or threats of harm, you can report it to the police.", "says": {"AAP": ["aap-cyberbullying"], "RCN": ["rcn-school-bullying-helping"], "NL": ["nji-mijn-kind-wordt-gepest"], "1177": ["se-1177-mobbning"], "KH": ["kidshealth-bullying"]}, "safety": true, "range": {"AAP": "no age given", "RCN": "5-11 years", "NL": "no age given", "1177": "no age given"}},
  {"id": "H4", "section": "help", "text": "If your child keeps bullying, they may need professional help to stop.", "says": {"AAP": ["aap-bullying"], "RCN": ["rcn-your-child-bullying"], "UNICEF": ["unicef-bullying"]}, "range": {"AAP": "no age given", "RCN": "5-11 years", "UNICEF": "no age given"}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Friends at this age", intro: "What bodies describe as usual between the fifth and 13th birthdays. Ages are given where bodies agree for only part of that time." },
  { id: "making", theme: "friends", title: "Making and keeping friends" },
  { id: "fallingout", theme: "friends", title: "Falling out and being left out" },
  { id: "what", theme: "friends", title: "What bullying is" },
  { id: "signs", theme: "friends", title: "Signs your child is being bullied", intro: "Some of these signs can have other causes." },
  { id: "bullied", theme: "friends", title: "If your child is being bullied" },
  { id: "school", theme: "friends", title: "Talking to the school" },
  { id: "bullies", theme: "friends", title: "If your child bullies others" },
  { id: "bystander", theme: "friends", title: "Standing up for others" },
  { id: "online", theme: "friends", title: "Bullying online", intro: "Online safety in general is under Screens." },
  { id: "help", theme: "help", title: "Friends and bullying" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 5–12 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "friends", title: "Friends and bullying", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [60, 156];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N1": {"RCN": [[60, 108]], "NL": [[72, 156], [120, 156]], "AEP": [[72, 144]], "1177": [[60, 84], [96, 120], [120, 156]], "BR": [[72, 120]], "UNICEF": [[72, 132]]},
  "N3": {"RCN": [[60, 108], [72, 144]], "NL": [[72, 156]], "1177": [[72, 96], [96, 120], [120, 156]]},
  "N4": {"RCN": [[60, 108]], "NL": [[72, 156]], "AEP": [[72, 144]], "1177": [[96, 120], [120, 156]]},
  "P0": {"NL": [[72, 156]], "1177": [[120, 156]], "UNICEF": [[72, 132]]},
  "F1": {"AAP": [[60, 156]], "RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[96, 120], [120, 156]]},
  "F2": {"AAP": [[60, 156]], "RCN": [[60, 108]]},
  "M2": {"RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[96, 120], [120, 156]], "HPB": [null], "UNICEF": [[72, 132]]},
  "M3": {"RCN": [[60, 108], [72, 144]], "NL": [[72, 156]], "AEP": [[72, 144]], "HPB": [null], "KH": [[0, 216]]},
  "M4": {"AAP": [null], "RCN": [[60, 108]], "NL": [[72, 156]], "AEP": [[72, 144]], "UNICEF": [null]},
  "F3": {"AAP": [[60, 156]], "RCN": [[60, 108]], "NL": [[72, 156]]},
  "F5": {"AAP": [[60, 156]], "RCN": [[60, 108]], "NL": [[72, 156]]},
  "D1": {"AAP": [null], "RCN": [[60, 144]], "UNICEF": [null], "KH": [[0, 216]]},
  "D2": {"AAP": [null], "AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "D2s": {"AAP": [null], "NL": [[72, 156], null], "AEP": [null], "1177": [null], "KH": [[0, 216]]},
  "D6": {"AAP": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "D3": {"AAP": [null], "RCN": [[60, 144]], "AEP": [null], "KH": [[0, 216]]},
  "D4": {"AAP": [null], "RCN": [[60, 144]], "NL": [[72, 156], null], "AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "S9": {"AAP": [null], "NL": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "S1": {"AAP": [null], "AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "S2": {"AAP": [null], "AEP": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "S5": {"AAP": [null], "AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "S3": {"AAP": [null], "AEP": [null], "UNICEF": [null]},
  "S10": {"AEP": [null], "1177": [null], "UNICEF": [null]},
  "S6": {"AAP": [null], "AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "S4": {"AAP": [null], "AEP": [[72, 144]], "UNICEF": [null]},
  "S7": {"AAP": [null], "AEP": [null], "1177": [null]},
  "Y0": {"RCN": [[60, 144]], "NL": [[72, 156]], "1177": [null]},
  "Y14": {"AEP": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "Y1": {"AAP": [null], "RCN": [[60, 144]], "NL": [null], "AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "Y2": {"RCN": [[60, 144]], "AEP": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "Y3": {"AAP": [null], "RCN": [[60, 144]], "NL": [null]},
  "Y4": {"RCN": [[60, 144]], "AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "Y5": {"RCN": [[60, 144]], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "Y6": {"AAP": [null], "RCN": [[60, 144]], "NL": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "Y12": {"NL": [null], "1177": [null], "KH": [[0, 216]]},
  "Y8": {"AAP": [null], "RCN": [[60, 144]], "NL": [null], "1177": [null]},
  "Y10": {"AAP": [null], "RCN": [[60, 144]], "NL": [null], "1177": [null], "KH": [[0, 216]]},
  "SC1": {"AAP": [null], "RCN": [[60, 108], [60, 144]], "NL": [null], "AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "SC6": {"RCN": [[60, 144]], "1177": [null], "KH": [[0, 216]]},
  "SC3": {"AAP": [null], "RCN": [[60, 144]], "AEP": [null], "KH": [[0, 216]]},
  "SC4": {"AAP": [null], "RCN": [[60, 144]], "1177": [null]},
  "B2": {"AAP": [null], "RCN": [[60, 144]], "NL": [null], "1177": [null], "KH": [[0, 216]]},
  "B12": {"NL": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "B3": {"AAP": [null], "RCN": [[60, 144]], "NL": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "B4": {"AAP": [null], "RCN": [[60, 144]], "NL": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "B14": {"RCN": [[60, 144]], "UNICEF": [null], "KH": [[0, 216]]},
  "B6": {"AAP": [null], "RCN": [[60, 144]], "NL": [null], "UNICEF": [null]},
  "B7": {"AAP": [null], "RCN": [[60, 144]], "NL": [null], "KH": [[0, 216]]},
  "B8": {"AAP": [null], "RCN": [[60, 144]], "NL": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "B9": {"AAP": [null], "RCN": [[60, 144]], "NL": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "V1": {"AAP": [null], "NL": [null], "AEP": [null], "KH": [[0, 216]]},
  "V4": {"AAP": [null], "NL": [null], "UNICEF": [null]},
  "V2": {"AAP": [null], "NL": [null], "UNICEF": [null]},
  "O1": {"AAP": [null], "NL": [null], "AEP": [null], "1177": [null], "UNICEF": [null], "KH": [[0, 216]]},
  "O3": {"AAP": [null], "1177": [[96, 120], [120, 156]], "UNICEF": [null]},
  "O4": {"AAP": [null], "AEP": [null], "1177": [[96, 120], [120, 156]], "UNICEF": [null]},
  "O9": {"NL": [null], "AEP": [null]},
  "O7": {"AAP": [null], "NL": [null], "1177": [null], "KH": [[0, 216]]},
  "H1": {"AAP": [[60, 156]], "RCN": [[60, 108]]},
  "H2": {"AAP": [null], "RCN": [[60, 144]], "AEP": [null], "UNICEF": [null]},
  "PY": {"AAP": [null], "NL": [null], "1177": [null]},
  "H3": {"AAP": [null], "RCN": [[60, 144]], "NL": [null], "1177": [null], "KH": [[0, 216]]},
  "H4": {"AAP": [null], "RCN": [[60, 144]], "UNICEF": [null]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [

];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {

};
// Points whose agreement holds for only part of 3 to 5 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"N3": {"from": 72, "to": 156, "words": "(agreed for 6 to 12 years)"}, "N4": {"from": 72, "to": 156, "words": "(agreed for 6 to 12 years)"}, "P0": {"from": 72, "to": 156, "words": "(agreed for 6 to 12 years)"}, "F2": {"from": 60, "to": 108, "words": "(agreed for 5 to 8 years)"}, "H1": {"from": 60, "to": 108, "words": "(agreed for 5 to 8 years)"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "nji-kind-6-12-vriendschap-anderen", body: "NL", flag: "no date shown" },
  { ref: "nji-kind-6-12-vriendschap-groep", body: "NL", flag: "no date shown" },
  { ref: "nji-kind-10-12-media", body: "NL", flag: "no date shown" },
  { ref: "nji-mijn-kind-wordt-gepest", body: "NL", flag: "no date shown" },
  { ref: "nji-mijn-kind-pest", body: "NL", flag: "no date shown" },
  { ref: "nji-kind-doen-bij-pesten", body: "NL", flag: "no date shown" },
  { ref: "nji-kinderen-pesten-elkaar", body: "NL", flag: "no date shown" },
  { ref: "unicef-bullying", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-talk-school-bullying", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-mh-conversation-6-10", body: "UNICEF", flag: "no date shown" },
  { ref: "aep-bullying", body: "AEP", flag: "no date shown" },
  { ref: "aep-ciberacoso-prevencion", body: "AEP", flag: "no date shown" },
  { ref: "aep-6-11-colegio", body: "AEP", flag: "no date shown" },
  { ref: "aep-6-11-desarrollo", body: "AEP", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 13 Dec 2026; ledger: project files parenting/5-12y/saved-2026-12-13.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
