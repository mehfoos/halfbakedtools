// Behaviour and feelings, 5–12 years (fifth to 13th birthday): what public health and professional bodies advise parents.
// First pass, 13 Dec 2026, by Claude (Opus 5.5, high effort), under the owner's delegation of judgement calls (13 Dec
// 2026). Independent check applied (below). On the 5–12 years page (web/age-5-12y.ts). Every tick was matched by program to the owner's copy; the
// exact words are in the project file parenting/5-12y/behaviour-5-12y-first-pass-quotes.md. This file is generated:
// change parenting/5-12y/scripts/build_behaviour.py and behaviour_ev.py (project files), not this file.
// Scope: praise and connection, family rules and routines, consequences and discipline (loss of privileges, time-out),
// feelings and anger, worries and fears, self-esteem, responsibility and independence (chores), lying and squabbles,
// looking after yourself, and when to get help. Mental health, anxiety, ADHD and autism are a signpost only (kind
// "conditions", links to bodies' own pages), not restated. Swearing, cheating and rewards have one body each so far
// and are not shown (see the quotes file); pocket money is shown for 8 to 11 years (AAP and Spain's AEP).
// Age rule for this band (brief, 13 Dec 2026): a page counts if its range covers all of 5–12, starts inside the band
// and runs to the 13th birthday or later, or lies wholly inside it; not if it starts before the fifth birthday and
// ends inside the band. "a to b years" = [12a, 12(b+1)) months. A page with no age counts as "no age given"; a section
// with its own age heading takes that heading's range. Safeguard for wide bands (owner's decision, 6 Dec 2026):
// SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Calls (for ../DECISIONS.md; detail in the quotes file): Raising Children Network's pages labelled 3-8 years
// (consequences, time-out, calming down, reward charts, resilience, money) and 4-8 (cheating) are not counted (age
// rule); the AAP's "Gradeschool-Age Children" section is read as 5 to 12 years, and AAP pages adapted from its books
// are read by their own text (no age), not by the book's title; 1177's outburst page ("mainly 2 to 12 years") covers
// the band; Brazil's handbook counts only by its 5-6 and 6-9 sections. Time-out (D9) is shown as agreed by the AAP and
// Raising Children Network (5 to 11 years), with 1177's lone dissent (never without professional guidance) in its
// note, as the agreement rules say for a lone non-safety dissent. D1 and Y1 are safety-related. The NHS challenging
// behaviour page (social care guide, written for carers) is not counted (independent check F1).
// Second pass (late pages), 13 Dec 2026: adds Singapore's HPB (its two save-list pages, saved late, and two HPB pages
// filed under friends; all give no age), further NHS, NJi and UNICEF lines, and points C6, F11, F12, F13. The AAP's
// sibling rivalry page was never saved; its sibling relationships page is used in its place.
// Independent check by a separate session (Opus 5.5, 13 Dec 2026; checks/behaviour-5-12y-independent-check.md),
// applied the same day by Claude (Opus 5.5). 84 points and 292 ticks before; 87 points and 297 ticks after.
// F1 applied: the NHS challenging behaviour page (carers, learning disabilities) is not counted; D10, H2 Agreed.
// F2 applied: SB1 without Raising Children Network (its lines are about the parent helping): agreed from age 6.
// F3 applied: N13 without 1177's 8-9 line (about opinions, not privacy): agreed from age 10.
// F4 applied: C6 reworded as advice (try talking while you do something together).
// F5 applied: R4 (write the family rules down) shown, agreed for 8 to 9 years (RCN, 1177), as S6.
// F6 applied: FE2 notes Spain's AEP (play down normal signs of fear); "never make fun" moved to the CPS detail.
// F7 applied: F9 reworded (gently ask, especially if your child seems upset): "regularly" was UNICEF 6-10 only.
// F8 applied: F2 gives 1177's limit (said to a sibling who saw an outburst) in its detail.
// F9 applied: the NJi's "Mijn kinderen pesten elkaar" (no age) adds the NJi to D1 and D17 (D17 now shown, Agreed)
// and quotes on D16 and D13.
// F10 applied: new point S12 (work out solutions together): CPS, Raising Children Network, 1177, HPB.
// F11 not applied: AEP's family meals line is in teasers only (lead's call 11); saving its page is for the owner.
// Weak ticks: D13 drops Raising Children Network (its problem-solving line moves to S12); S8 adds HPB (14 ways #8);
// C3 uses the BR quote the check suggests. The rest hold (no change).
// Minor, not applied: the aap-disciplining-your-child and aep-miedos-fobias dates are shared R() lines with other
// topics and bands (and references.json), so they are left for the lead; the 3-8 signpost link is for the owner.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "NL" | "AEP"
  | "1177" | "BR" | "HPB" | "UNICEF" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-anger", "nhs-talk-feelings", "nhs-autism-signs-children", "nhs-adhd-children"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-autism-in-children"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-disciplining-your-child", "aap-when-children-lie", "aap-chores", "aap-kids-money", "aap-self-esteem", "aap-temperament", "aap-sibling-relationships", "aap-5cs-school-age", "aap-early-signs-adhd"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-children-and-fears", "cps-self-esteem", "cps-autism", "cps-anxiety"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-school-age-behaviour", "rcn-connecting-school-age", "rcn-family-rules", "rcn-routines", "rcn-attention", "rcn-swearing", "rcn-loss-of-privilege", "rcn-morning-routine", "rcn-homework", "rcn-supporting-friendships", "rcn-mental-health-3-8"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-kind-6-12-algemeen", "nji-kind-6-12-grenzen", "nji-kind-6-12-sociaal-emotioneel", "nji-kind-6-12-zelfbeeld", "nji-kind-6-12-zelfstandigheid", "nji-kind-voelt-zich-niet-fijn", "nji-kind-6-12-vriendschap-groep", "nji-kinderen-pesten-elkaar"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-miedos-fobias", "aep-6-11-desarrollo"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-utbrott", "se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"] },
  { code: "BR", name: "Ministry of Health (Ministério da Saúde)", country: "Brazil", refs: ["br-caderneta-crianca-7ed"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-nurturing-self-esteem", "hpb-parenting-tips-healthy-relationship", "hpb-14-ways-mental-wellbeing", "hpb-building-resilience"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-mh-conversation-6-10", "unicef-mh-conversation-11-13"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-autism-signs", "kidshealth-adhd", "kidshealth-breathing-exercises", "kidshealth-emotions-behaviour-support"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "AEP", "1177", "BR"];

export type Section = "normal" | "praise" | "connect" | "rules" | "discipline" | "others" | "feelings" | "fears" | "esteem" | "yourself" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/5-12y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N2", "section": "normal", "text": "Fears and worries are a normal part of growing up.", "says": {"CPS": ["cps-children-and-fears"], "RCN": ["rcn-school-age-behaviour"], "AEP": ["aep-miedos-fobias"], "1177": ["se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar"]}, "range": {"CPS": "no age given", "RCN": "5-8 years", "AEP": "no age given", "1177": "6 to 7 years; 8 to 9 years"}},
  {"id": "N3", "section": "normal", "text": "Fears are often about real things, such as getting hurt or ill (agreed for 5 to 8 years).", "says": {"CPS": ["cps-children-and-fears"], "RCN": ["rcn-school-age-behaviour"], "1177": ["se-1177-utveckling-6-7-ar"]}, "range": {"RCN": "5-8 years", "1177": "6 to 7 years"}, "detail": {"CPS": "Fears are more reality-based, such as storms, fires or injury, though they may be out of proportion.", "RCN": "For example criticism, tests, failure, physical harm, illness, and ghosts."}},
  {"id": "N4", "section": "normal", "text": "Most fears pass on their own as children grow.", "says": {"CPS": ["cps-children-and-fears"], "AEP": ["aep-miedos-fobias"], "1177": ["se-1177-utveckling-8-9-ar"]}, "range": {"AEP": "no age given", "1177": "8 to 9 years"}},
  {"id": "N5", "section": "normal", "text": "Tiredness and hunger make difficult behaviour more likely.", "says": {"RCN": ["rcn-school-age-behaviour", "rcn-routines"], "NL": ["nji-kind-6-12-sociaal-emotioneel"], "1177": ["se-1177-utbrott"]}, "range": {"NL": "6-12 jaar"}},
  {"id": "N6", "section": "normal", "text": "Children differ in temperament: some find it harder than others to manage strong feelings.", "says": {"AAP": ["aap-temperament"], "1177": ["se-1177-utbrott"], "HPB": ["hpb-building-resilience"]}, "range": {"AAP": "no age given", "HPB": "no age given"}},
  {"id": "N7", "section": "normal", "text": "Rules and fairness start to matter a lot to children (agreed for 5 to 10 years).", "says": {"AAP": ["aap-5cs-school-age"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"AAP": "5 to 10 years", "BR": "5 to 6 years"}},
  {"id": "N8", "section": "normal", "text": "Your child wants to do more on their own but still needs your support.", "says": {"RCN": ["rcn-school-age-behaviour", "rcn-connecting-school-age"], "NL": ["nji-kind-6-12-algemeen", "nji-kind-6-12-zelfstandigheid"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"]}, "range": {"RCN": "5-8 years", "NL": "6-12 jaar"}},
  {"id": "N9", "section": "normal", "text": "Children still need your help to manage strong feelings.", "says": {"RCN": ["rcn-school-age-behaviour", "rcn-connecting-school-age"], "NL": ["nji-kind-6-12-sociaal-emotioneel"], "1177": ["se-1177-utbrott", "se-1177-utveckling-5-6-ar"]}, "range": {"RCN": "5-8 years", "NL": "6-12 jaar"}},
  {"id": "N14", "section": "normal", "text": "Children slowly get better at controlling their feelings and behaviour as they grow (agreed from age 6).", "says": {"NL": ["nji-kind-6-12-algemeen", "nji-kind-6-12-sociaal-emotioneel"], "1177": ["se-1177-utbrott"]}, "range": {"NL": "6-12 jaar"}},
  {"id": "N15", "section": "normal", "text": "All children feel angry or frustrated at times: this is normal.", "says": {"NHS": ["nhs-anger"], "NL": ["nji-kind-voelt-zich-niet-fijn"], "HPB": ["hpb-building-resilience"]}, "range": {"NHS": "no age given", "NL": "no age given", "HPB": "no age given"}},
  {"id": "N12", "section": "normal", "text": "Children compare themselves with others more, and many become more critical of themselves (agreed from age 6).", "says": {"RCN": ["rcn-connecting-school-age"], "NL": ["nji-kind-6-12-zelfbeeld"], "1177": ["se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"]}, "range": {"RCN": "5-8 years", "NL": "6-12 jaar", "1177": "8 to 9 years; 10 to 12 years"}},
  {"id": "P1", "section": "praise", "text": "Notice when your child behaves well and tell them.", "says": {"AAP": ["aap-disciplining-your-child"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-school-age-behaviour", "rcn-attention"], "NL": ["nji-kind-6-12-grenzen"], "1177": ["se-1177-utbrott"], "BR": ["br-caderneta-crianca-7ed"], "HPB": ["hpb-14-ways-mental-wellbeing", "hpb-building-resilience"], "UNICEF": ["unicef-mh-conversation-6-10"]}, "range": {"AAP": "no age given", "CPS": "no age given", "NL": "6-12 jaar", "BR": "6 to 9 years", "HPB": "no age given", "UNICEF": "6-10 years"}},
  {"id": "P2", "section": "praise", "text": "When you praise, say exactly what your child did well.", "says": {"AAP": ["aap-disciplining-your-child"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-routines"], "NL": ["nji-kind-6-12-grenzen"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"AAP": "no age given", "CPS": "no age given", "NL": "6-12 jaar", "BR": "6 to 9 years"}},
  {"id": "P3", "section": "praise", "text": "Praise your child's effort, not only what they achieve.", "says": {"NHS": ["nhs-anger"], "AAP": ["aap-chores", "aap-self-esteem"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-attention", "rcn-homework"], "NL": ["nji-kind-6-12-zelfbeeld"], "HPB": ["hpb-building-resilience"], "UNICEF": ["unicef-mh-conversation-6-10"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given", "NL": "6-12 jaar", "HPB": "no age given", "UNICEF": "6-10 years"}},
  {"id": "P4", "section": "praise", "text": "Give your child much more praise and encouragement than criticism.", "says": {"RCN": ["rcn-attention"], "1177": ["se-1177-utbrott"]}},
  {"id": "C1", "section": "connect", "text": "Make time to do things together that you both enjoy.", "says": {"CPS": ["cps-self-esteem"], "RCN": ["rcn-connecting-school-age"], "1177": ["se-1177-utbrott", "se-1177-utveckling-8-9-ar"], "HPB": ["hpb-parenting-tips-healthy-relationship", "hpb-14-ways-mental-wellbeing"], "UNICEF": ["unicef-mh-conversation-6-10"]}, "range": {"CPS": "no age given", "RCN": "5-8 years", "HPB": "no age given", "UNICEF": "6-10 years"}},
  {"id": "C2", "section": "connect", "text": "Show your child plenty of love and affection.", "says": {"AAP": ["aap-self-esteem"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-attention"], "NL": ["nji-kind-6-12-zelfbeeld"], "AEP": ["aep-6-11-desarrollo"], "1177": ["se-1177-utbrott"], "HPB": ["hpb-nurturing-self-esteem"], "UNICEF": ["unicef-mh-conversation-6-10", "unicef-mh-conversation-11-13"]}, "range": {"AAP": "no age given", "CPS": "no age given", "NL": "6-12 jaar", "AEP": "6 a 11 años", "HPB": "no age given", "UNICEF": "6-10 years; 11-13 years"}},
  {"id": "C3", "section": "connect", "text": "Listen to your child and show interest when they want to talk.", "says": {"AAP": ["aap-disciplining-your-child"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-connecting-school-age"], "NL": ["nji-kind-6-12-zelfbeeld"], "1177": ["se-1177-utbrott", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-10-12-ar"], "BR": ["br-caderneta-crianca-7ed"], "HPB": ["hpb-14-ways-mental-wellbeing"], "UNICEF": ["unicef-mh-conversation-6-10", "unicef-mh-conversation-11-13"]}, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "5-8 years", "NL": "6-12 jaar", "BR": "6 to 9 years", "HPB": "no age given", "UNICEF": "6-10 years; 11-13 years"}},
  {"id": "C6", "section": "connect", "text": "Try talking with your child while you do something together, such as cooking or travelling.", "says": {"RCN": ["rcn-connecting-school-age"], "NL": ["nji-kind-6-12-grenzen"], "1177": ["se-1177-utbrott"]}, "range": {"RCN": "5-8 years", "NL": "6-12 jaar"}, "detail": {"NL": "For talking about unwanted behaviour: calmly, for example while you are doing something together, not straight after a big row."}},
  {"id": "C4", "section": "connect", "text": "Eat together as a family when you can: meals are a good time to connect (agreed for 5 to 8 years).", "says": {"AAP": ["aap-sibling-relationships"], "RCN": ["rcn-connecting-school-age"]}, "range": {"AAP": "no age given", "RCN": "5-8 years"}},
  {"id": "R1", "section": "rules", "text": "Have clear family rules.", "says": {"AAP": ["aap-disciplining-your-child"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-school-age-behaviour", "rcn-family-rules"], "NL": ["nji-kind-6-12-grenzen", "nji-kind-6-12-zelfstandigheid"], "1177": ["se-1177-utbrott"]}, "range": {"AAP": "no age given", "CPS": "no age given", "NL": "6-12 jaar"}, "detail": {"RCN": "A short list of positive family rules is better than a long one.", "NL": "Start with the limits that matter most to you: children can usually remember no more than five to seven rules."}},
  {"id": "R2", "section": "rules", "text": "Explain the reasons for your rules in words your child understands.", "says": {"AAP": ["aap-disciplining-your-child"], "RCN": ["rcn-routines", "rcn-loss-of-privilege"], "NL": ["nji-kind-6-12-grenzen"], "1177": ["se-1177-utbrott"]}, "range": {"AAP": "no age given", "NL": "6-12 jaar"}},
  {"id": "R3", "section": "rules", "text": "Involve your child in making family rules and decisions.", "says": {"RCN": ["rcn-family-rules", "rcn-loss-of-privilege"], "NL": ["nji-kind-6-12-grenzen", "nji-kind-6-12-zelfstandigheid"], "AEP": ["aep-6-11-desarrollo"], "1177": ["se-1177-utbrott", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "UNICEF": ["unicef-mh-conversation-6-10"]}, "range": {"NL": "6-12 jaar", "AEP": "6 a 11 años", "UNICEF": "6-10 years"}},
  {"id": "R4", "section": "rules", "text": "Write the family rules down (agreed for 8 to 9 years).", "says": {"RCN": ["rcn-family-rules"], "1177": ["se-1177-utveckling-8-9-ar"]}, "range": {"1177": "8 to 9 years"}, "detail": {"RCN": "And display them where everyone can see them.", "1177": "Children of this age often like written agreements: what is written down is easier to stick to, for children and parents."}},
  {"id": "R5", "section": "rules", "text": "Set an example: your child learns from how you behave.", "says": {"NHS": ["nhs-anger"], "AAP": ["aap-disciplining-your-child", "aap-temperament"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-family-rules", "rcn-swearing"], "NL": ["nji-kind-6-12-grenzen"], "1177": ["se-1177-utbrott"], "HPB": ["hpb-14-ways-mental-wellbeing", "hpb-building-resilience"], "UNICEF": ["unicef-mh-conversation-6-10"]}, "range": {"NHS": "no age given", "CPS": "no age given", "NL": "6-12 jaar", "HPB": "no age given", "UNICEF": "6-10 years"}},
  {"id": "R6", "section": "rules", "text": "Regular routines help your child know what is expected.", "says": {"AAP": ["aap-chores"], "RCN": ["rcn-school-age-behaviour", "rcn-routines"], "NL": ["nji-kind-6-12-grenzen"], "1177": ["se-1177-utbrott"], "HPB": ["hpb-building-resilience"]}, "range": {"AAP": "no age given", "NL": "6-12 jaar", "HPB": "no age given"}},
  {"id": "R7", "section": "rules", "text": "Plan ahead for times when trouble is likely, such as busy mornings.", "says": {"AAP": ["aap-disciplining-your-child"], "RCN": ["rcn-routines"], "1177": ["se-1177-utbrott"]}, "range": {"AAP": "no age given"}},
  {"id": "R8", "section": "rules", "text": "Tell your child in advance what is going to happen next.", "says": {"AAP": ["aap-disciplining-your-child", "aap-temperament"], "RCN": ["rcn-school-age-behaviour"], "1177": ["se-1177-utbrott"]}, "range": {"AAP": "no age given", "RCN": "5-8 years"}},
  {"id": "R9", "section": "rules", "text": "Tell your child what to do, rather than only what not to do.", "says": {"RCN": ["rcn-school-age-behaviour", "rcn-family-rules"], "NL": ["nji-kind-6-12-grenzen"], "1177": ["se-1177-utbrott"]}, "range": {"NL": "6-12 jaar"}},
  {"id": "R10", "section": "rules", "text": "Keep your expectations realistic.", "says": {"AAP": ["aap-chores", "aap-self-esteem"], "1177": ["se-1177-utbrott"], "HPB": ["hpb-14-ways-mental-wellbeing"]}, "range": {"AAP": "no age given", "HPB": "no age given"}},
  {"id": "R11", "section": "rules", "text": "Leave your child free time: too many scheduled activities can be stressful.", "says": {"RCN": ["rcn-routines"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"1177": "5 to 6 years; 8 to 9 years; 10 to 12 years", "BR": "6 to 9 years"}},
  {"id": "D11", "section": "discipline", "text": "Try to understand why your child is behaving this way before you respond.", "says": {"NHS": ["nhs-anger", "nhs-talk-feelings"], "AAP": ["aap-disciplining-your-child"], "RCN": ["rcn-family-rules", "rcn-swearing", "rcn-loss-of-privilege"], "1177": ["se-1177-utbrott"]}, "range": {"NHS": "no age given", "AAP": "no age given"}},
  {"id": "D10", "section": "discipline", "text": "Pay less attention to minor misbehaviour that isn't dangerous.", "says": {"AAP": ["aap-disciplining-your-child"], "RCN": ["rcn-attention"]}, "range": {"AAP": "no age given"}},
  {"id": "D4", "section": "discipline", "text": "Tell your child in advance what will happen if they break a rule.", "says": {"AAP": ["aap-disciplining-your-child"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-family-rules", "rcn-loss-of-privilege"]}, "range": {"CPS": "no age given"}},
  {"id": "D5", "section": "discipline", "text": "Be consistent: respond in the same way each time a rule is broken.", "says": {"AAP": ["aap-disciplining-your-child"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-loss-of-privilege"], "NL": ["nji-kind-6-12-grenzen"]}, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "6-15 years", "NL": "6-12 jaar"}},
  {"id": "D16", "section": "discipline", "text": "Make it clear that the behaviour is the problem, not your child.", "says": {"NHS": ["nhs-anger"], "NL": ["nji-kind-6-12-grenzen", "nji-kinderen-pesten-elkaar"], "HPB": ["hpb-14-ways-mental-wellbeing", "hpb-building-resilience"]}, "range": {"NHS": "no age given", "NL": "no age given", "HPB": "no age given"}},
  {"id": "D8", "section": "discipline", "text": "Keep consequences reasonable (agreed from age 6).", "says": {"AAP": ["aap-disciplining-your-child"], "RCN": ["rcn-loss-of-privilege"]}, "range": {"RCN": "6-15 years"}, "detail": {"RCN": "Reasonable, brief and practical: for example, not 'no bike for a month'."}},
  {"id": "D6", "section": "discipline", "text": "Taking away a privilege, such as screen time, can be a consequence.", "says": {"AAP": ["aap-chores"], "RCN": ["rcn-swearing", "rcn-loss-of-privilege"]}, "range": {"AAP": "no age given"}, "detail": {"RCN": "From 6 years, when other approaches haven't worked; explained beforehand and used only occasionally."}},
  {"id": "D7", "section": "discipline", "text": "Never take away something your child needs, such as a meal (agreed from age 6).", "says": {"AAP": ["aap-disciplining-your-child"], "RCN": ["rcn-loss-of-privilege"]}, "range": {"AAP": "no age given", "RCN": "6-15 years"}, "detail": {"RCN": "Children have a right to things like food, water and feeling loved."}},
  {"id": "D9", "section": "discipline", "text": "A short time-out can be used as a consequence (agreed for 5 to 11 years).", "says": {"AAP": ["aap-disciplining-your-child"], "RCN": ["rcn-swearing"]}, "range": {"AAP": "no age given", "RCN": "5-11 years"}, "detail": {"AAP": "When a specific rule is broken; children can learn to take their own time-out and come back when they feel in control, which also works for older children.", "RCN": "Named among possible consequences for repeated swearing."}, "note": "Sweden's 1177 says never to use time-out without guidance and support from, for example, a child psychiatry clinic, and never to use a shame corner."},
  {"id": "D1", "section": "discipline", "text": "Never smack or hit your child.", "says": {"AAP": ["aap-disciplining-your-child"], "RCN": ["rcn-school-age-behaviour"], "NL": ["nji-kinderen-pesten-elkaar"], "1177": ["se-1177-utbrott"]}, "safety": true, "range": {"RCN": "5-8 years", "NL": "no age given"}},
  {"id": "D2s", "section": "discipline", "text": "Don't shout at or scold your child: it doesn't help and can make things worse.", "says": {"AAP": ["aap-disciplining-your-child", "aap-chores"], "1177": ["se-1177-utbrott", "se-1177-utveckling-5-6-ar"]}, "range": {"AAP": "no age given"}},
  {"id": "D2h", "section": "discipline", "text": "Never humiliate or shame your child.", "says": {"AAP": ["aap-disciplining-your-child"], "CPS": ["cps-self-esteem"], "1177": ["se-1177-utbrott"]}, "range": {"AAP": "no age given", "CPS": "no age given"}},
  {"id": "D17", "section": "discipline", "text": "Don't call your child names.", "says": {"NL": ["nji-kinderen-pesten-elkaar"], "HPB": ["hpb-building-resilience", "hpb-14-ways-mental-wellbeing"]}, "range": {"NL": "no age given", "HPB": "no age given"}, "detail": {"NL": "Hitting, kicking, name-calling and other physical or verbal violence are always wrong.", "HPB": "Avoid words like lazy, naughty or stupid: they don't show what acceptable behaviour is."}},
  {"id": "D3", "section": "discipline", "text": "Don't use threats or fear to make your child behave.", "says": {"AEP": ["aep-miedos-fobias"], "1177": ["se-1177-utbrott", "se-1177-utveckling-5-6-ar"]}, "range": {"AEP": "no age given"}, "detail": {"1177": "Never threaten to hit your child; at 5 to 6, avoid threats such as leaving them behind in a shop."}},
  {"id": "D13", "section": "discipline", "text": "When everyone is calm, talk with your child about what happened and what to do next time.", "says": {"NHS": ["nhs-talk-feelings"], "CPS": ["cps-self-esteem"], "NL": ["nji-kind-6-12-grenzen", "nji-kinderen-pesten-elkaar"], "1177": ["se-1177-utbrott", "se-1177-utveckling-6-7-ar"]}, "range": {"NHS": "no age given", "CPS": "no age given", "NL": "no age given"}},
  {"id": "D12", "section": "discipline", "text": "If you get it wrong, say sorry to your child.", "says": {"AAP": ["aap-disciplining-your-child"], "1177": ["se-1177-utbrott"], "UNICEF": ["unicef-mh-conversation-11-13"]}, "range": {"AAP": "no age given", "UNICEF": "11-13 years"}},
  {"id": "L1", "section": "others", "text": "If your child lies, talk about why honesty and telling the truth matter (agreed for 5 to 8 years).", "says": {"AAP": ["aap-when-children-lie"], "RCN": ["rcn-school-age-behaviour"]}, "range": {"AAP": "no age given", "RCN": "5-8 years"}},
  {"id": "SB1", "section": "others", "text": "Give children a chance to sort out simple disagreements themselves (agreed from age 6).", "says": {"AAP": ["aap-sibling-relationships"], "NL": ["nji-kind-6-12-vriendschap-groep"]}, "range": {"AAP": "no age given", "NL": "6-12 jaar"}, "detail": {"AAP": "Between siblings; step in calmly and listen to both sides if they can't, or if you are worried about a child's wellbeing.", "NL": "Between children, as long as it doesn't get out of hand with kicking, hitting or shouting; step in if it does and they can't sort it out."}},
  {"id": "Y2", "section": "feelings", "text": "Stay calm when your child's behaviour is difficult.", "says": {"AAP": ["aap-disciplining-your-child"], "RCN": ["rcn-swearing"], "1177": ["se-1177-utbrott"]}, "range": {"AAP": "no age given", "RCN": "5-11 years"}},
  {"id": "F1", "section": "feelings", "text": "Help your child put their feelings into words, such as 'I can see you're angry'.", "says": {"RCN": ["rcn-connecting-school-age", "rcn-swearing"], "NL": ["nji-kind-6-12-sociaal-emotioneel"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar"], "HPB": ["hpb-building-resilience"]}, "range": {"RCN": "5-11 years", "NL": "6-12 jaar", "1177": "5 to 6 years; 6 to 7 years", "HPB": "no age given"}},
  {"id": "F2", "section": "feelings", "text": "Let your child know it is OK to feel angry (agreed for 5 to 11 years).", "says": {"RCN": ["rcn-swearing"], "1177": ["se-1177-utbrott"]}, "range": {"RCN": "5-11 years"}, "detail": {"1177": "Said to a brother or sister who has seen an outburst: strong feelings exist, and they too have the right to get angry sometimes."}},
  {"id": "F9", "section": "feelings", "text": "Gently ask your child how they are, especially if they seem upset or not themselves.", "says": {"NHS": ["nhs-talk-feelings"], "NL": ["nji-kind-voelt-zich-niet-fijn"], "UNICEF": ["unicef-mh-conversation-6-10", "unicef-mh-conversation-11-13"]}, "range": {"NHS": "no age given", "NL": "no age given", "UNICEF": "6-10 years; 11-13 years"}},
  {"id": "F8", "section": "feelings", "text": "Help your child see things from other people's point of view (agreed for 10 to 12 years).", "says": {"NL": ["nji-kind-6-12-sociaal-emotioneel"], "1177": ["se-1177-utveckling-10-12-ar"]}, "range": {"NL": "6-12 jaar", "1177": "10 to 12 years"}},
  {"id": "F6", "section": "feelings", "text": "Talk to your child about your own feelings (agreed for 6 to 8 years).", "says": {"RCN": ["rcn-school-age-behaviour"], "NL": ["nji-kind-6-12-sociaal-emotioneel"], "1177": ["se-1177-utveckling-6-7-ar"]}, "range": {"RCN": "5-8 years", "NL": "6-12 jaar", "1177": "6 to 7 years"}},
  {"id": "F11", "section": "feelings", "text": "Help your child spot the early signs that they are getting angry (agreed from age 6).", "says": {"NHS": ["nhs-anger"], "NL": ["nji-kind-6-12-sociaal-emotioneel"]}, "range": {"NHS": "no age given", "NL": "6-12 jaar"}, "detail": {"NL": "Children don't yet recognise the signs, such as getting tired, very restless, frustrated or angry: tell your child what you see."}},
  {"id": "F3", "section": "feelings", "text": "Teach your child ways to calm down, such as taking slow, deep breaths.", "says": {"NHS": ["nhs-anger"], "AAP": ["aap-5cs-school-age"], "CPS": ["cps-children-and-fears"], "RCN": ["rcn-swearing"], "NL": ["nji-kind-6-12-sociaal-emotioneel"], "HPB": ["hpb-building-resilience"], "KH": ["kidshealth-breathing-exercises"]}, "range": {"NHS": "no age given", "AAP": "5 to 10 years", "CPS": "no age given", "RCN": "5-11 years", "NL": "6-12 jaar", "HPB": "no age given"}},
  {"id": "F13", "section": "feelings", "text": "Being active can help your child manage anger and stress.", "says": {"NHS": ["nhs-anger"], "HPB": ["hpb-building-resilience"]}, "range": {"NHS": "no age given", "HPB": "no age given"}},
  {"id": "F12", "section": "feelings", "text": "Talking to another adult they trust, such as a grandparent or teacher, can help your child.", "says": {"NHS": ["nhs-anger", "nhs-talk-feelings"], "HPB": ["hpb-building-resilience"]}, "range": {"NHS": "no age given", "HPB": "no age given"}},
  {"id": "FE2", "section": "fears", "text": "Take your child's fears seriously (agreed for 5 to 9 years).", "says": {"CPS": ["cps-children-and-fears"], "RCN": ["rcn-school-age-behaviour"], "1177": ["se-1177-utveckling-8-9-ar"]}, "range": {"CPS": "no age given", "RCN": "5-8 years", "1177": "8 to 9 years"}, "detail": {"CPS": "Respect that the fear is real for your child, and don't make fun of them."}, "note": "The Spanish Paediatric Association advises playing down a child's normal signs of fear and trying to stay calm at stressful moments."},
  {"id": "FE3", "section": "fears", "text": "Help your child face fears gently, step by step, without forcing them.", "says": {"CPS": ["cps-children-and-fears"], "RCN": ["rcn-school-age-behaviour"], "AEP": ["aep-miedos-fobias"], "1177": ["se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar"]}, "range": {"CPS": "no age given", "RCN": "5-8 years", "AEP": "no age given", "1177": "6 to 7 years; 8 to 9 years"}},
  {"id": "FE4", "section": "fears", "text": "Praise your child when they do something they were afraid of.", "says": {"CPS": ["cps-children-and-fears"], "RCN": ["rcn-school-age-behaviour"], "AEP": ["aep-miedos-fobias"]}, "range": {"CPS": "no age given", "RCN": "5-8 years", "AEP": "no age given"}},
  {"id": "FE6", "section": "fears", "text": "Try to stay calm about your own fears in front of your child.", "says": {"CPS": ["cps-children-and-fears"], "AEP": ["aep-miedos-fobias"]}, "range": {"CPS": "no age given", "AEP": "no age given"}},
  {"id": "FE7", "section": "fears", "text": "Choose films, games and shows that won't frighten your child.", "says": {"CPS": ["cps-children-and-fears"], "AEP": ["aep-miedos-fobias"], "1177": ["se-1177-utveckling-5-6-ar"]}, "range": {"AEP": "no age given", "1177": "5 to 6 years"}, "note": "On the news, the NHS (citing the Mental Health Foundation) says not to try to block all news, which is unlikely to work and could increase fears, but to explain what happened truthfully in a way that suits your child's age."},
  {"id": "FE10", "section": "fears", "text": "Prepare your child ahead for new or difficult events.", "says": {"CPS": ["cps-children-and-fears"], "AEP": ["aep-miedos-fobias"], "1177": ["se-1177-utveckling-8-9-ar"]}, "range": {"CPS": "no age given", "AEP": "no age given", "1177": "8 to 9 years"}},
  {"id": "S1", "section": "esteem", "text": "Help your child find and build on things they are good at and enjoy.", "says": {"AAP": ["aap-5cs-school-age"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-supporting-friendships"], "NL": ["nji-kind-6-12-zelfbeeld"], "HPB": ["hpb-14-ways-mental-wellbeing", "hpb-building-resilience"]}, "range": {"AAP": "5 to 10 years", "CPS": "no age given", "RCN": "5-8 years", "NL": "6-12 jaar", "HPB": "no age given"}},
  {"id": "S2", "section": "esteem", "text": "Help your child see mistakes and setbacks as part of learning.", "says": {"AAP": ["aap-self-esteem"], "CPS": ["cps-self-esteem"], "NL": ["nji-kind-6-12-zelfbeeld"], "AEP": ["aep-6-11-desarrollo"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar"], "HPB": ["hpb-nurturing-self-esteem", "hpb-building-resilience"]}, "range": {"AAP": "no age given", "CPS": "no age given", "NL": "6-12 jaar", "AEP": "6 a 11 años", "1177": "5 to 6 years; 6 to 7 years", "HPB": "no age given"}},
  {"id": "S3", "section": "esteem", "text": "Share your own mistakes, and show how you move on from them.", "says": {"AAP": ["aap-disciplining-your-child", "aap-self-esteem"], "CPS": ["cps-self-esteem"], "NL": ["nji-kind-6-12-zelfbeeld"], "HPB": ["hpb-building-resilience"]}, "range": {"AAP": "no age given", "CPS": "no age given", "NL": "6-12 jaar", "HPB": "no age given"}},
  {"id": "S4", "section": "esteem", "text": "Avoid criticising your child too much.", "says": {"AAP": ["aap-self-esteem"], "1177": ["se-1177-utbrott", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"]}, "range": {"AAP": "no age given"}},
  {"id": "S5", "section": "esteem", "text": "Give your child jobs to help with at home.", "says": {"AAP": ["aap-chores"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-routines"], "AEP": ["aep-6-11-desarrollo"], "1177": ["se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"AAP": "no age given", "CPS": "no age given", "AEP": "6 a 11 años", "1177": "8 to 9 years; 10 to 12 years", "BR": "5 to 6 years; 6 to 9 years"}},
  {"id": "S6", "section": "esteem", "text": "Add new jobs one at a time (agreed for 8 to 9 years).", "says": {"AAP": ["aap-chores"], "1177": ["se-1177-utveckling-8-9-ar"]}, "range": {"AAP": "no age given", "1177": "8 to 9 years"}},
  {"id": "S8", "section": "esteem", "text": "Give your child more responsibility and independence as they grow.", "says": {"AAP": ["aap-chores", "aap-self-esteem"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-morning-routine"], "NL": ["nji-kind-6-12-zelfstandigheid"], "AEP": ["aep-6-11-desarrollo"], "BR": ["br-caderneta-crianca-7ed"], "HPB": ["hpb-14-ways-mental-wellbeing"]}, "range": {"AAP": "no age given", "CPS": "no age given", "RCN": "5-8 years", "NL": "6-12 jaar", "AEP": "6 a 11 años", "BR": "6 to 9 years", "HPB": "no age given"}},
  {"id": "S9", "section": "esteem", "text": "Don't overprotect: let your child try to solve problems themselves, with help if needed.", "says": {"AAP": ["aap-self-esteem"], "NL": ["nji-kind-6-12-zelfbeeld"], "AEP": ["aep-miedos-fobias", "aep-6-11-desarrollo"], "1177": ["se-1177-utveckling-8-9-ar"], "HPB": ["hpb-building-resilience"]}, "range": {"AAP": "no age given", "NL": "6-12 jaar", "AEP": "no age given", "1177": "8 to 9 years", "HPB": "no age given"}},
  {"id": "S12", "section": "esteem", "text": "Work out solutions to problems together, so your child learns how to solve problems.", "says": {"CPS": ["cps-self-esteem"], "RCN": ["rcn-school-age-behaviour"], "1177": ["se-1177-utbrott", "se-1177-utveckling-10-12-ar"], "HPB": ["hpb-building-resilience"]}, "range": {"CPS": "no age given", "RCN": "5-8 years", "HPB": "no age given"}},
  {"id": "N13", "section": "esteem", "text": "Respect your child's growing need for privacy (agreed from age 10).", "says": {"NL": ["nji-kind-6-12-zelfstandigheid"], "1177": ["se-1177-utveckling-10-12-ar"]}, "range": {"NL": "6-12 jaar", "1177": "10 to 12 years"}},
  {"id": "S10", "section": "esteem", "text": "Let your child make choices that suit their age.", "says": {"AAP": ["aap-self-esteem"], "CPS": ["cps-self-esteem"], "NL": ["nji-kind-6-12-grenzen"], "1177": ["se-1177-utveckling-10-12-ar"], "HPB": ["hpb-parenting-tips-healthy-relationship"]}, "range": {"AAP": "no age given", "CPS": "no age given", "NL": "6-12 jaar", "1177": "10 to 12 years", "HPB": "no age given"}, "detail": {"1177": "At 10 to 12, some things the child decides, some you decide together. At 6 to 7, don't give too much responsibility for important decisions."}},
  {"id": "M1", "section": "esteem", "text": "Pocket money can help your child learn to manage money (agreed for 8 to 11 years).", "says": {"AAP": ["aap-kids-money"], "AEP": ["aep-6-11-desarrollo"]}, "range": {"AAP": "no age given", "AEP": "a partir de los 8-9 años (página de 6 a 11 años)"}},
  {"id": "Y1", "section": "yourself", "text": "If you feel you might lose control, make sure your child is safe and step away for a few minutes to calm down.", "says": {"AAP": ["aap-disciplining-your-child"], "1177": ["se-1177-utbrott"]}, "safety": true, "range": {"AAP": "no age given"}},
  {"id": "Y3", "section": "yourself", "text": "Look after yourself.", "says": {"RCN": ["rcn-school-age-behaviour", "rcn-connecting-school-age"], "NL": ["nji-kind-6-12-sociaal-emotioneel"], "1177": ["se-1177-utbrott"]}, "range": {"RCN": "5-8 years", "NL": "6-12 jaar"}},
  {"id": "Y4", "section": "yourself", "text": "Talk to people you trust, such as family, friends or other parents, when things are hard.", "says": {"RCN": ["rcn-school-age-behaviour"], "NL": ["nji-kind-6-12-algemeen", "nji-kind-voelt-zich-niet-fijn"], "1177": ["se-1177-utbrott"]}, "range": {"RCN": "5-8 years", "NL": "no age given"}},
  {"id": "FE9", "section": "help", "text": "Get advice if fears or worries get in the way of everyday life.", "says": {"CPS": ["cps-children-and-fears"], "RCN": ["rcn-school-age-behaviour"], "AEP": ["aep-miedos-fobias"], "1177": ["se-1177-utveckling-6-7-ar"]}, "range": {"CPS": "no age given", "RCN": "5-8 years", "AEP": "no age given", "1177": "6 to 7 years"}},
  {"id": "H1", "section": "help", "text": "Get help if your child's behaviour causes problems both at home and at school.", "says": {"AAP": ["aap-chores"], "1177": ["se-1177-utbrott"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "For example, if your child keeps not doing everyday jobs at home and has similar problems at school."}},
  {"id": "H2", "section": "help", "text": "Ask for help if you are finding your child's behaviour hard to cope with.", "says": {"RCN": ["rcn-school-age-behaviour", "rcn-loss-of-privilege"], "1177": ["se-1177-utbrott"]}},
  {"id": "H5", "section": "help", "text": "Your child's school or your doctor can help you find support.", "says": {"NHS": ["nhs-talk-feelings"], "RCN": ["rcn-swearing"], "NL": ["nji-kind-voelt-zich-niet-fijn"], "1177": ["se-1177-utbrott", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"]}, "range": {"NHS": "no age given", "RCN": "5-11 years", "NL": "no age given"}},
  {"id": "H8", "section": "help", "text": "Parenting support, such as a parenting programme, may be available where you live.", "says": {"1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"], "KH": ["kidshealth-emotions-behaviour-support"]}, "range": {"KH": "no age given"}},
  {"id": "H3", "section": "help", "text": "Get help if your child's anger or outbursts carry on, or could hurt them or others.", "says": {"NHS": ["nhs-anger"], "1177": ["se-1177-utbrott"]}, "range": {"NHS": "no age given"}},
  {"id": "H7", "section": "help", "text": "See your doctor if your child often feels bad about themselves and it doesn't get better (agreed from age 6).", "says": {"CPS": ["cps-self-esteem"], "NL": ["nji-kind-6-12-zelfbeeld"]}, "range": {"CPS": "no age given", "NL": "6-12 jaar"}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Behaviour and feelings at this age", intro: "What bodies describe as usual between the fifth and 13th birthdays. Ages are given where bodies agree for only part of that time." },
  { id: "praise", theme: "behaviour", title: "Encouraging good behaviour" },
  { id: "connect", theme: "behaviour", title: "Time together and listening" },
  { id: "rules", theme: "behaviour", title: "Rules and routines" },
  { id: "discipline", theme: "behaviour", title: "When rules are broken", intro: "Bodies agree on what not to do: never smack, shout or shame. Consequences such as losing a privilege are described with limits." },
  { id: "others", theme: "behaviour", title: "Lying and squabbles" },
  { id: "feelings", theme: "behaviour", title: "Feelings and anger" },
  { id: "fears", theme: "behaviour", title: "Worries and fears" },
  { id: "esteem", theme: "behaviour", title: "Confidence, responsibility and independence" },
  { id: "yourself", theme: "behaviour", title: "When it gets too much" },
  { id: "help", theme: "help", title: "Behaviour and feelings" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [
  {"section": "help", "kind": "conditions", "says": {"NHS": ["nhs-autism-signs-children", "nhs-adhd-children"], "HSE": ["hse-autism-in-children"], "AAP": ["aap-early-signs-adhd"], "CPS": ["cps-anxiety", "cps-autism"], "RCN": ["rcn-mental-health-3-8"], "KH": ["kidshealth-adhd", "kidshealth-autism-signs"]}},
];

/** This topic, for the age page (themes.ts, and the 5–12 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "behaviour", title: "Behaviour and feelings", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [60, 156];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N2": {"CPS": [null], "RCN": [[60, 108]], "AEP": [null], "1177": [[72, 96], [96, 120]]},
  "N3": {"CPS": [[60, 228]], "RCN": [[60, 108]], "1177": [[72, 96]]},
  "N4": {"CPS": [[60, 228]], "AEP": [null], "1177": [[96, 120]]},
  "N5": {"RCN": [[12, 156], [60, 108]], "NL": [[72, 156]], "1177": [[24, 156]]},
  "N6": {"AAP": [null], "1177": [[24, 156]], "HPB": [null]},
  "N7": {"AAP": [[60, 132]], "1177": [[60, 84], [72, 96], [96, 120], [120, 156]], "BR": [[60, 84]]},
  "N8": {"RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[60, 84], [72, 96], [96, 120], [120, 156]]},
  "N9": {"RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[24, 156], [60, 84]]},
  "N14": {"NL": [[72, 156]], "1177": [[24, 156]]},
  "N15": {"NHS": [null], "NL": [null], "HPB": [null]},
  "N12": {"RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[96, 120], [120, 156]]},
  "P1": {"AAP": [null], "CPS": [null], "RCN": [[12, 156], [60, 108]], "NL": [[72, 156]], "1177": [[24, 156]], "BR": [[72, 120]], "HPB": [null], "UNICEF": [[72, 132]]},
  "P2": {"AAP": [null], "CPS": [null], "RCN": [[12, 156]], "NL": [[72, 156]], "BR": [[72, 120]]},
  "P3": {"NHS": [null], "AAP": [null], "CPS": [null], "RCN": [[12, 156], [60, 228]], "NL": [[72, 156]], "HPB": [null], "UNICEF": [[72, 132]]},
  "P4": {"RCN": [[12, 156]], "1177": [[24, 156]]},
  "C1": {"CPS": [null], "RCN": [[60, 108]], "1177": [[24, 156], [96, 120]], "HPB": [null], "UNICEF": [[72, 132]]},
  "C2": {"AAP": [null], "CPS": [null], "RCN": [[12, 156]], "NL": [[72, 156]], "AEP": [[72, 144]], "1177": [[24, 156]], "HPB": [null], "UNICEF": [[72, 132], [132, 168]]},
  "C3": {"AAP": [null], "CPS": [null], "RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[24, 156], [72, 96], [120, 156]], "BR": [[72, 120]], "HPB": [null], "UNICEF": [[72, 132], [132, 168]]},
  "C6": {"RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[24, 156]]},
  "C4": {"AAP": [null], "RCN": [[60, 108]]},
  "R1": {"AAP": [null], "CPS": [null], "RCN": [[36, 216], [60, 108]], "NL": [[72, 156]], "1177": [[24, 156]]},
  "R2": {"AAP": [null], "RCN": [[12, 156], [72, 192]], "NL": [[72, 156]], "1177": [[24, 156]]},
  "R3": {"RCN": [[36, 216], [72, 192]], "NL": [[72, 156]], "AEP": [[72, 144]], "1177": [[24, 156], [96, 120], [120, 156]], "UNICEF": [[72, 132]]},
  "R4": {"RCN": [[36, 216]], "1177": [[96, 120]]},
  "R5": {"NHS": [null], "AAP": [[60, 156], null], "CPS": [null], "RCN": [[36, 216], [60, 144]], "NL": [[72, 156]], "1177": [[24, 156]], "HPB": [null], "UNICEF": [[72, 132]]},
  "R6": {"AAP": [null], "RCN": [[12, 156], [60, 108]], "NL": [[72, 156]], "1177": [[24, 156]], "HPB": [null]},
  "R7": {"AAP": [null], "RCN": [[12, 156]], "1177": [[24, 156]]},
  "R8": {"AAP": [null], "RCN": [[60, 108]], "1177": [[24, 156]]},
  "R9": {"RCN": [[36, 216], [60, 108]], "NL": [[72, 156]], "1177": [[24, 156]]},
  "R10": {"AAP": [null], "1177": [[24, 156]], "HPB": [null]},
  "R11": {"RCN": [[12, 156]], "1177": [[60, 84], [96, 120], [120, 156]], "BR": [[72, 120]]},
  "D11": {"NHS": [null], "AAP": [null], "RCN": [[36, 216], [60, 144], [72, 192]], "1177": [[24, 156]]},
  "D10": {"AAP": [null], "RCN": [[12, 156]]},
  "D4": {"AAP": [[60, 156], null], "CPS": [null], "RCN": [[36, 216], [72, 192]]},
  "D5": {"AAP": [null], "CPS": [null], "RCN": [[72, 192]], "NL": [[72, 156]]},
  "D16": {"NHS": [null], "NL": [[72, 156], null], "HPB": [null]},
  "D8": {"AAP": [[60, 156]], "RCN": [[72, 192]]},
  "D6": {"AAP": [null], "RCN": [[60, 144], [72, 192]]},
  "D7": {"AAP": [null], "RCN": [[72, 192]]},
  "D9": {"AAP": [null], "RCN": [[60, 144]]},
  "D1": {"AAP": [[60, 156], null], "RCN": [[60, 108]], "NL": [null], "1177": [[24, 156]]},
  "D2s": {"AAP": [null], "1177": [[24, 156], [60, 84]]},
  "D2h": {"AAP": [null], "CPS": [null], "1177": [[24, 156]]},
  "D17": {"NL": [null], "HPB": [null]},
  "D3": {"AEP": [null], "1177": [[24, 156], [60, 84]]},
  "D13": {"NHS": [null], "CPS": [null], "NL": [[72, 156], null], "1177": [[24, 156], [72, 96]]},
  "D12": {"AAP": [null], "1177": [[24, 156]], "UNICEF": [[132, 168]]},
  "L1": {"AAP": [null], "RCN": [[60, 108]]},
  "SB1": {"AAP": [null], "NL": [[72, 156]]},
  "Y2": {"AAP": [null], "RCN": [[60, 144]], "1177": [[24, 156]]},
  "F1": {"RCN": [[60, 108], [60, 144]], "NL": [[72, 156]], "1177": [[60, 84], [72, 96]], "HPB": [null]},
  "F2": {"RCN": [[60, 144]], "1177": [[24, 156]]},
  "F9": {"NHS": [null], "NL": [null], "UNICEF": [[72, 132], [132, 168]]},
  "F8": {"NL": [[72, 156]], "1177": [[120, 156]]},
  "F6": {"RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[72, 96]]},
  "F11": {"NHS": [null], "NL": [[72, 156]]},
  "F3": {"NHS": [null], "AAP": [[60, 132]], "CPS": [null], "RCN": [[60, 144]], "NL": [[72, 156]], "HPB": [null], "KH": [[36, 228]]},
  "F13": {"NHS": [null], "HPB": [null]},
  "F12": {"NHS": [null], "HPB": [null]},
  "FE2": {"CPS": [null], "RCN": [[60, 108]], "1177": [[96, 120]]},
  "FE3": {"CPS": [null], "RCN": [[60, 108]], "AEP": [null], "1177": [[72, 96], [96, 120]]},
  "FE4": {"CPS": [null], "RCN": [[60, 108]], "AEP": [null]},
  "FE6": {"CPS": [null], "AEP": [null]},
  "FE7": {"CPS": [[60, 228], null], "AEP": [null], "1177": [[60, 84]]},
  "FE10": {"CPS": [null], "AEP": [null], "1177": [[96, 120]]},
  "S1": {"AAP": [[60, 132]], "CPS": [null], "RCN": [[60, 108]], "NL": [[72, 156]], "HPB": [null]},
  "S2": {"AAP": [null], "CPS": [null], "NL": [[72, 156]], "AEP": [[72, 144]], "1177": [[60, 84], [72, 96]], "HPB": [null]},
  "S3": {"AAP": [null], "CPS": [null], "NL": [[72, 156]], "HPB": [null]},
  "S4": {"AAP": [null], "1177": [[24, 156], [72, 96], [96, 120], [120, 156]]},
  "S5": {"AAP": [null], "CPS": [null], "RCN": [[12, 156]], "AEP": [[72, 144]], "1177": [[96, 120], [120, 156]], "BR": [[60, 84], [72, 120]]},
  "S6": {"AAP": [null], "1177": [[96, 120]]},
  "S8": {"AAP": [null], "CPS": [null], "RCN": [[60, 108]], "NL": [[72, 156]], "AEP": [[72, 144]], "BR": [[72, 120]], "HPB": [null]},
  "S9": {"AAP": [null], "NL": [[72, 156]], "AEP": [[72, 144], null], "1177": [[96, 120]], "HPB": [null]},
  "S12": {"CPS": [null], "RCN": [[60, 108]], "1177": [[24, 156], [120, 156]], "HPB": [null]},
  "N13": {"NL": [[72, 156]], "1177": [[120, 156]]},
  "S10": {"AAP": [null], "CPS": [null], "NL": [[72, 156]], "1177": [[120, 156]], "HPB": [null]},
  "M1": {"AAP": [null], "AEP": [[96, 144]]},
  "Y1": {"AAP": [null], "1177": [[24, 156]]},
  "Y3": {"RCN": [[60, 108]], "NL": [[72, 156]], "1177": [[24, 156]]},
  "Y4": {"RCN": [[60, 108]], "NL": [[72, 156], null], "1177": [[24, 156]]},
  "FE9": {"CPS": [null], "RCN": [[60, 108]], "AEP": [null], "1177": [[72, 96]]},
  "H1": {"AAP": [null], "1177": [[24, 156]]},
  "H2": {"RCN": [[60, 108], [72, 192]], "1177": [[24, 156]]},
  "H5": {"NHS": [null], "RCN": [[60, 144]], "NL": [null], "1177": [[24, 156], [72, 96], [96, 120], [120, 156]]},
  "H8": {"1177": [[60, 84], [72, 96], [96, 120], [120, 156]], "KH": [null]},
  "H3": {"NHS": [null], "1177": [[24, 156]]},
  "H7": {"CPS": [null], "NL": [[72, 156]]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [
  {"point": "C6", "body": "UNICEF", "why": "its page is for another age (11-13 years)"},
  {"point": "S1", "body": "1177", "why": "its page is for another age (10 to 12 years)"},
  {"point": "S8", "body": "1177", "why": "its page is for another age (10 to 12 years)"},
];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {
  "C6": {"UNICEF": {"spans": [[132, 168]]}},
  "S1": {"1177": {"spans": [[120, 156]]}},
  "S8": {"1177": {"spans": [[120, 156]]}},
};
// Points whose agreement holds for only part of 3 to 5 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"N3": {"from": 60, "to": 108, "words": "(agreed for 5 to 8 years)"}, "N7": {"from": 60, "to": 132, "words": "(agreed for 5 to 10 years)"}, "N14": {"from": 72, "to": 156, "words": "(agreed from age 6)"}, "N12": {"from": 72, "to": 156, "words": "(agreed from age 6)"}, "C4": {"from": 60, "to": 108, "words": "(agreed for 5 to 8 years)"}, "R4": {"from": 96, "to": 120, "words": "(agreed for 8 to 9 years)"}, "D8": {"from": 72, "to": 156, "words": "(agreed from age 6)"}, "D7": {"from": 72, "to": 156, "words": "(agreed from age 6)"}, "D9": {"from": 60, "to": 144, "words": "(agreed for 5 to 11 years)"}, "L1": {"from": 60, "to": 108, "words": "(agreed for 5 to 8 years)"}, "SB1": {"from": 72, "to": 156, "words": "(agreed from age 6)"}, "F2": {"from": 60, "to": 144, "words": "(agreed for 5 to 11 years)"}, "F8": {"from": 120, "to": 156, "words": "(agreed for 10 to 12 years)"}, "F6": {"from": 72, "to": 108, "words": "(agreed for 6 to 8 years)"}, "F11": {"from": 72, "to": 156, "words": "(agreed from age 6)"}, "FE2": {"from": 60, "to": 120, "words": "(agreed for 5 to 9 years)"}, "S6": {"from": 96, "to": 120, "words": "(agreed for 8 to 9 years)"}, "N13": {"from": 120, "to": 156, "words": "(agreed from age 10)"}, "M1": {"from": 96, "to": 144, "words": "(agreed for 8 to 11 years)"}, "H7": {"from": 72, "to": 156, "words": "(agreed from age 6)"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aep-miedos-fobias", body: "AEP", flag: "no date shown" },
  { ref: "nji-kind-6-12-algemeen", body: "NL", flag: "no date shown" },
  { ref: "nji-kind-6-12-grenzen", body: "NL", flag: "no date shown" },
  { ref: "nji-kind-6-12-sociaal-emotioneel", body: "NL", flag: "no date shown" },
  { ref: "nji-kind-6-12-zelfbeeld", body: "NL", flag: "no date shown" },
  { ref: "nji-kind-6-12-zelfstandigheid", body: "NL", flag: "no date shown" },
  { ref: "nji-kind-voelt-zich-niet-fijn", body: "NL", flag: "no date shown" },
  { ref: "unicef-mh-conversation-6-10", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-mh-conversation-11-13", body: "UNICEF", flag: "no date shown" },
  { ref: "aep-6-11-desarrollo", body: "AEP", flag: "no date shown" },
  { ref: "nji-kind-6-12-vriendschap-groep", body: "NL", flag: "no date shown" },
  { ref: "nji-kinderen-pesten-elkaar", body: "NL", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 13 Dec 2026; ledger: project files parenting/5-12y/saved-2026-12-13.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
