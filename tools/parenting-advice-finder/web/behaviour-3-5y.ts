// Behaviour and emotions, 3–5 years (third to fifth birthday): what public health and professional bodies advise parents.
// 10 Dec 2026: FIRST PASS by Claude (Opus 5.5, high effort) under the owner's delegation of parenting review calls
// (5 Dec 2026); INDEPENDENT CHECK by a separate session (Opus 5.5, 11 Dec 2026; project file
// parenting/3-5y/behaviour-3-5y-independent-check.md), applied the same day. On the 3–5 years page since 11 Dec 2026 (PR 35). Every tick was matched
// by program to the owner's copy; the exact words are in the project file parenting/3-5y/behaviour-3-5y-first-pass-quotes.md. This file is
// generated: change parenting/3-5y/scripts/build_behaviour.py and behaviour_ev.py (project files), not this file.
// Bodies: eleven (NHS, Ireland's HSE, the American Academy of Pediatrics, the Canadian Paediatric Society, Raising
// Children Network, the Netherlands Youth Institute, the Spanish Paediatric Association, Sweden's 1177, Health New
// Zealand's book, Brazil's handbook, UNICEF and KidsHealth NZ). The 1–3 years evidence is reused for pages whose own age reaches past
// the third birthday. Lines whose own age starts before the third birthday and ends inside 3–5 years are left out by the
// age rule; the NHS and HSE tantrum pages are toddler pages by their titles and are left out whole. Spain's two
// tantrum pages give no range of their own and count as "no age given" (check F1). KidsHealth NZ is counted by its own sentences (owner's decision, 10 Dec
// 2026 23:41 UTC): its tantrum-page sentences that share a run of 7 or more words with Raising Children Network or
// Health New Zealand's book don't count; the rest do.
// Age rule for this band (proposed, to be recorded in ../DECISIONS.md with the band page): as in sleep-3-5y.ts. The
// Netherlands Youth Institute's "Kleuter" pages are for 4 to 6 years (they start inside the band and run past it).
// Safeguard for wide bands (owner's decision, 6 Dec 2026), applied as in the 1–3 years modules: SPANS, NOT_COUNTED
// and AGE_STATED, checked by the test.
// Calls (for ../DECISIONS.md): D2 time-out is "Bodies differ" (the HSE and 1177 v the AAP, Raising Children Network
// and the Canadian Paediatric Society, which all three allow it from age 3 with limits); Raising Children Network's
// time-out lines, filed at 1–3 years under "not for under-3s", count on the "can be used" side here; so do Spain's AEP's
// (alone in a room for 5 to 10 minutes, in its detail). T3, D1 and Y1 are safety-related.
// Round 2 (11 Dec 2026, owner's "Pursue and complete the 4 remaining items as well"): the AAP's "Growing Independence"
// page is read as 4 to 6 years, by its own heading ("Children from 4 to 6 years old are:"), not as 3 to 5 by the site's
// menu. P4e, SE1, IN1, D8 and FO1 then hold only from the fourth birthday and say "(agreed for 4-year-olds)".
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "NL" | "AEP"
  | "1177" | "HNZ" | "BR" | "UNICEF" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-behaviour-problems", "nhs-autism-signs-children", "nhs-adhd-children"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-child-bites", "hse-behaviour-problems", "hse-development-2-5y", "hse-autism-in-children"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-disciplining-your-child", "aap-time-outs", "aap-shape-behavior", "aap-spanking", "aap-aggressive-behavior", "aap-emotional-preschool", "aap-growing-independence", "aap-social-preschool", "aap-early-signs-autism", "aap-early-signs-adhd"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-positive-discipline", "cps-children-and-fears", "cps-self-esteem", "cps-autism", "cps-anxiety"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-tantrums", "rcn-discipline", "rcn-redirecting", "rcn-good-behaviour-tips", "rcn-smacking", "rcn-praise", "rcn-self-regulation", "rcn-sharing", "rcn-preschooler-behaviour", "rcn-time-out", "rcn-consequences", "rcn-calm-down", "rcn-preschool-friendships", "rcn-emotions-play-preschoolers", "rcn-connecting-preschooler", "rcn-positive-behaviour", "rcn-early-signs-autism", "rcn-mental-health-3-8"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-kleuter-structuur-grenzen", "nji-kleuter-emotionele-ontwikkeling", "nji-kleuter-zelfstandigheid", "nji-kleuter-zelfbeeld", "nji-kleuter-vriendschap"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-rabietas-nino-pequeno", "aep-rabietas-comprender", "aep-comportamiento"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-utbrott", "se-1177-arg-pa-barn"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012"] },
  { code: "BR", name: "Ministry of Health (Ministério da Saúde)", country: "Brazil", refs: ["br-caderneta-crianca-7ed"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-discipline"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-tantrums", "kidshealth-autism-signs", "kidshealth-adhd"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "AEP", "1177", "BR"];

export type Section = "expect" | "prevent" | "tantrum" | "others" | "limits" | "feelings" | "fears" | "yourself" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/3-5y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N1", "section": "expect", "text": "Tantrums are still common at this age and are a normal part of development.", "says": {"RCN": ["rcn-preschooler-behaviour"], "AEP": ["aep-rabietas-nino-pequeno", "aep-rabietas-comprender"], "1177": ["se-1177-utbrott"], "BR": ["br-caderneta-crianca-7ed"], "KH": ["kidshealth-tantrums"]}, "range": {"AEP": "no age given"}},
  {"id": "N2", "section": "expect", "text": "Tantrums happen when children have strong feelings that they can't yet manage or put into words.", "says": {"HSE": ["hse-behaviour-problems"], "AEP": ["aep-rabietas-comprender"], "1177": ["se-1177-utbrott"], "BR": ["br-caderneta-crianca-7ed"], "KH": ["kidshealth-tantrums"]}, "range": {"HSE": "no age given", "AEP": "no age given"}},
  {"id": "N13", "section": "expect", "text": "Children often still find it hard to manage strong feelings, and need your help to calm down.", "says": {"HSE": ["hse-behaviour-problems"], "RCN": ["rcn-preschooler-behaviour", "rcn-calm-down"], "NL": ["nji-kleuter-emotionele-ontwikkeling"]}, "range": {"HSE": "no age given", "NL": "4 to 6 years"}},
  {"id": "N3", "section": "expect", "text": "A tantrum is more likely when a child is tired or hungry.", "says": {"NHS": ["nhs-behaviour-problems"], "HSE": ["hse-behaviour-problems"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-smacking", "rcn-self-regulation", "rcn-calm-down"], "AEP": ["aep-rabietas-comprender"], "1177": ["se-1177-utbrott"]}, "range": {"HSE": "no age given", "CPS": "no age given", "AEP": "no age given"}},
  {"id": "N4", "section": "expect", "text": "Tantrums usually become less frequent as children get older.", "says": {"HSE": ["hse-development-2-5y"], "RCN": ["rcn-preschooler-behaviour"], "1177": ["se-1177-utbrott"], "KH": ["kidshealth-tantrums"]}, "detail": {"RCN": "You should see fewer tantrums after your child turns 4."}},
  {"id": "N12", "section": "expect", "text": "Your child is not having a tantrum on purpose or to upset you.", "says": {"HSE": ["hse-behaviour-problems"], "RCN": ["rcn-tantrums"], "AEP": ["aep-rabietas-comprender"], "1177": ["se-1177-utbrott"]}, "range": {"HSE": "no age given", "AEP": "no age given"}},
  {"id": "N6", "section": "expect", "text": "Wanting to do things for themselves is a normal part of growing up.", "says": {"HSE": ["hse-development-2-5y"], "RCN": ["rcn-preschooler-behaviour"], "AEP": ["aep-rabietas-nino-pequeno"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"AEP": "no age given"}},
  {"id": "N5a", "section": "expect", "text": "Hitting, biting or pushing other children is common in young children.", "says": {"HSE": ["hse-child-bites"], "AAP": ["aap-aggressive-behavior"]}, "range": {"HSE": "no age given"}},
  {"id": "N7b", "section": "expect", "text": "Children of this age are still learning to share and take turns.", "says": {"AAP": ["aap-social-preschool"], "RCN": ["rcn-sharing", "rcn-preschool-friendships"]}},
  {"id": "N8", "section": "expect", "text": "A big change, such as a new baby, moving house or starting preschool, can affect a child's behaviour.", "says": {"NHS": ["nhs-behaviour-problems"], "HSE": ["hse-behaviour-problems"], "1177": ["se-1177-arg-pa-barn"]}, "range": {"HSE": "no age given"}},
  {"id": "N11", "section": "expect", "text": "Difficult behaviour is often a young child's way of telling you something.", "says": {"CPS": ["cps-positive-discipline"], "AEP": ["aep-rabietas-nino-pequeno", "aep-comportamiento"], "1177": ["se-1177-utbrott"]}, "range": {"CPS": "no age given", "AEP": "no age given"}},
  {"id": "N15", "section": "expect", "text": "Imaginary friends are common at this age and nothing to worry about.", "says": {"AAP": ["aap-emotional-preschool"], "RCN": ["rcn-preschooler-behaviour"], "NL": ["nji-kleuter-vriendschap"]}, "range": {"NL": "4 to 6 years"}},
  {"id": "P4", "section": "prevent", "text": "Notice when your child behaves well and praise them for it.", "says": {"NHS": ["nhs-behaviour-problems"], "HSE": ["hse-behaviour-problems", "hse-child-bites", "hse-development-2-5y"], "AAP": ["aap-disciplining-your-child", "aap-shape-behavior", "aap-aggressive-behavior"], "CPS": ["cps-positive-discipline", "cps-self-esteem"], "RCN": ["rcn-good-behaviour-tips", "rcn-praise", "rcn-preschooler-behaviour", "rcn-consequences"], "NL": ["nji-kleuter-structuur-grenzen"], "AEP": ["aep-comportamiento"], "1177": ["se-1177-utbrott"], "HNZ": ["healthnz-he7012"], "BR": ["br-caderneta-crianca-7ed"], "UNICEF": ["unicef-discipline"]}, "range": {"CPS": "no age given", "NL": "4 to 6 years", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "P4s", "section": "prevent", "text": "When you praise, say exactly what your child did well.", "says": {"NHS": ["nhs-behaviour-problems"], "HSE": ["hse-child-bites"], "AAP": ["aap-disciplining-your-child"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-praise"]}, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "P4e", "section": "prevent", "text": "Praise your child's effort, not only what they manage to do (agreed for 4-year-olds).", "says": {"AAP": ["aap-growing-independence"], "CPS": ["cps-self-esteem"], "NL": ["nji-kleuter-zelfstandigheid", "nji-kleuter-zelfbeeld"]}, "range": {"AAP": "4 to 6 years", "CPS": "no age given", "NL": "4 to 6 years"}},
  {"id": "P5a", "section": "prevent", "text": "Have a few clear, simple rules.", "says": {"HSE": ["hse-behaviour-problems", "hse-development-2-5y"], "AAP": ["aap-disciplining-your-child", "aap-aggressive-behavior"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-preschooler-behaviour"], "NL": ["nji-kleuter-structuur-grenzen"], "AEP": ["aep-rabietas-nino-pequeno"]}, "range": {"CPS": "no age given", "NL": "4 to 6 years", "AEP": "no age given"}},
  {"id": "P5c", "section": "prevent", "text": "Respond in the same way each time, so your child knows what to expect.", "says": {"NHS": ["nhs-behaviour-problems"], "HSE": ["hse-development-2-5y"], "CPS": ["cps-positive-discipline", "cps-self-esteem"], "NL": ["nji-kleuter-structuur-grenzen"], "HNZ": ["healthnz-he7012"], "UNICEF": ["unicef-discipline"]}, "range": {"CPS": "no age given", "NL": "4 to 6 years", "UNICEF": "no age given"}},
  {"id": "P5b", "section": "prevent", "text": "Agree the rules with the other adults who look after your child.", "says": {"NHS": ["nhs-behaviour-problems"], "HSE": ["hse-behaviour-problems"], "RCN": ["rcn-smacking"]}, "range": {"HSE": "no age given"}},
  {"id": "P13", "section": "prevent", "text": "Choose your battles: before saying no, ask yourself whether it really matters.", "says": {"RCN": ["rcn-good-behaviour-tips"], "HNZ": ["healthnz-he7012"]}},
  {"id": "P3", "section": "prevent", "text": "Offer your child simple choices.", "says": {"HSE": ["hse-development-2-5y"], "AAP": ["aap-emotional-preschool"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-preschooler-behaviour"], "NL": ["nji-kleuter-structuur-grenzen"], "KH": ["kidshealth-tantrums"]}, "range": {"CPS": "no age given", "NL": "4 to 6 years"}},
  {"id": "P8", "section": "prevent", "text": "Tell your child in advance what is going to happen, for example a few minutes before you leave the park.", "says": {"HSE": ["hse-behaviour-problems", "hse-development-2-5y"], "AAP": ["aap-disciplining-your-child"], "RCN": ["rcn-good-behaviour-tips"], "AEP": ["aep-rabietas-comprender"], "1177": ["se-1177-utbrott"]}, "range": {"AAP": "no age given", "AEP": "no age given"}},
  {"id": "P2", "section": "prevent", "text": "Keep a daily routine, so your child knows what to expect.", "says": {"HSE": ["hse-behaviour-problems", "hse-development-2-5y"], "AAP": ["aap-growing-independence"], "RCN": ["rcn-preschooler-behaviour"], "NL": ["nji-kleuter-structuur-grenzen"], "1177": ["se-1177-utbrott", "se-1177-arg-pa-barn"], "KH": ["kidshealth-tantrums"]}, "range": {"AAP": "4 to 6 years", "NL": "4 to 6 years"}},
  {"id": "P1", "section": "prevent", "text": "Notice what tends to set off your child's tantrums, and plan ahead for those times.", "says": {"HSE": ["hse-behaviour-problems"], "RCN": ["rcn-redirecting", "rcn-good-behaviour-tips", "rcn-smacking", "rcn-self-regulation", "rcn-preschooler-behaviour"], "AEP": ["aep-rabietas-comprender"], "1177": ["se-1177-arg-pa-barn"], "KH": ["kidshealth-tantrums"]}, "range": {"HSE": "no age given", "AEP": "no age given"}},
  {"id": "P6", "section": "prevent", "text": "When you see trouble starting, distract your child with something else.", "says": {"AAP": ["aap-aggressive-behavior"], "RCN": ["rcn-redirecting"], "UNICEF": ["unicef-discipline"]}, "range": {"UNICEF": "no age given"}},
  {"id": "P11a", "section": "prevent", "text": "Tell your child what to do, not only what to stop doing.", "says": {"HSE": ["hse-development-2-5y"], "AAP": ["aap-aggressive-behavior"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-good-behaviour-tips", "rcn-preschooler-behaviour"], "NL": ["nji-kleuter-structuur-grenzen", "nji-kleuter-zelfbeeld"], "1177": ["se-1177-utbrott"], "HNZ": ["healthnz-he7012"], "UNICEF": ["unicef-discipline"]}, "range": {"CPS": "no age given", "NL": "4 to 6 years", "UNICEF": "no age given"}},
  {"id": "P11b", "section": "prevent", "text": "Explain briefly and simply why something isn't allowed.", "says": {"NHS": ["nhs-behaviour-problems"], "AAP": ["aap-disciplining-your-child"], "NL": ["nji-kleuter-structuur-grenzen"], "1177": ["se-1177-utbrott"]}, "range": {"AAP": "no age given", "NL": "4 to 6 years"}},
  {"id": "P15", "section": "prevent", "text": "Use few words and short sentences.", "says": {"CPS": ["cps-positive-discipline"], "RCN": ["rcn-good-behaviour-tips"], "1177": ["se-1177-utbrott"], "HNZ": ["healthnz-he7012"]}, "range": {"CPS": "no age given"}},
  {"id": "P7", "section": "prevent", "text": "Set an example: your child learns by copying how you behave.", "says": {"HSE": ["hse-behaviour-problems", "hse-development-2-5y"], "AAP": ["aap-disciplining-your-child", "aap-shape-behavior", "aap-aggressive-behavior", "aap-social-preschool"], "CPS": ["cps-self-esteem"], "RCN": ["rcn-good-behaviour-tips"], "AEP": ["aep-rabietas-nino-pequeno", "aep-rabietas-comprender", "aep-comportamiento"], "HNZ": ["healthnz-he7012"], "BR": ["br-caderneta-crianca-7ed"], "KH": ["kidshealth-tantrums"]}, "range": {"CPS": "no age given", "AEP": "no age given"}},
  {"id": "P10", "section": "prevent", "text": "Don't bribe your child with sweets or treats to behave.", "says": {"NHS": ["nhs-behaviour-problems"], "AAP": ["aap-aggressive-behavior"]}},
  {"id": "P14", "section": "prevent", "text": "Minor misbehaviour that isn't dangerous can be ignored.", "says": {"AAP": ["aap-disciplining-your-child", "aap-shape-behavior"], "RCN": ["rcn-good-behaviour-tips"], "AEP": ["aep-comportamiento"], "HNZ": ["healthnz-he7012"]}, "range": {"AAP": "no age given", "AEP": "no age given"}},
  {"id": "P22", "section": "prevent", "text": "Spend one-to-one time with your child.", "says": {"HNZ": ["healthnz-he7012"], "UNICEF": ["unicef-discipline"]}, "range": {"UNICEF": "no age given"}},
  {"id": "SE1", "section": "prevent", "text": "Give your child small jobs to help with at home (agreed for 4-year-olds).", "says": {"AAP": ["aap-growing-independence"], "CPS": ["cps-self-esteem"], "NL": ["nji-kleuter-structuur-grenzen"]}, "range": {"AAP": "4 to 6 years", "CPS": "no age given", "NL": "4 to 6 years"}},
  {"id": "IN1", "section": "prevent", "text": "Let your child do things for themselves, such as getting dressed, with your help where needed (agreed for 4-year-olds).", "says": {"HSE": ["hse-development-2-5y"], "AAP": ["aap-growing-independence"], "NL": ["nji-kleuter-zelfstandigheid"]}, "range": {"AAP": "4 to 6 years", "NL": "4 to 6 years"}},
  {"id": "T1", "section": "tantrum", "text": "Try to stay calm yourself.", "says": {"HSE": ["hse-behaviour-problems"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-tantrums", "rcn-smacking", "rcn-time-out", "rcn-calm-down"], "NL": ["nji-kleuter-emotionele-ontwikkeling"], "AEP": ["aep-rabietas-nino-pequeno", "aep-rabietas-comprender"], "1177": ["se-1177-utbrott"], "BR": ["br-caderneta-crianca-7ed"], "UNICEF": ["unicef-discipline"], "KH": ["kidshealth-tantrums"]}, "range": {"HSE": "no age given", "CPS": "no age given", "NL": "4 to 6 years", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "T3", "section": "tantrum", "text": "Make sure your child and other people are safe, moving your child if you need to.", "says": {"RCN": ["rcn-tantrums", "rcn-calm-down"], "NL": ["nji-kleuter-emotionele-ontwikkeling"], "AEP": ["aep-rabietas-nino-pequeno", "aep-rabietas-comprender"], "1177": ["se-1177-utbrott", "se-1177-arg-pa-barn"], "KH": ["kidshealth-tantrums"]}, "safety": true, "range": {"NL": "4 to 6 years", "AEP": "no age given"}},
  {"id": "T2", "section": "tantrum", "text": "Don't give in: if you have said no, don't change it to yes to end the tantrum.", "says": {"RCN": ["rcn-tantrums"], "AEP": ["aep-rabietas-nino-pequeno", "aep-rabietas-comprender"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"AEP": "no age given"}},
  {"id": "T4", "section": "tantrum", "text": "Say what your child is feeling, for example 'I can see you're angry'.", "says": {"HSE": ["hse-behaviour-problems"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-tantrums", "rcn-smacking", "rcn-calm-down"], "NL": ["nji-kleuter-emotionele-ontwikkeling"], "AEP": ["aep-rabietas-comprender", "aep-comportamiento"], "1177": ["se-1177-arg-pa-barn"], "KH": ["kidshealth-tantrums"]}, "range": {"HSE": "no age given", "CPS": "no age given", "NL": "4 to 6 years", "AEP": "no age given"}},
  {"id": "T5a", "section": "tantrum", "text": "Stay close to your child until they calm down, giving them some space if they need it.", "says": {"HSE": ["hse-behaviour-problems"], "RCN": ["rcn-tantrums", "rcn-calm-down"], "NL": ["nji-kleuter-emotionele-ontwikkeling"], "1177": ["se-1177-utbrott"]}, "range": {"HSE": "no age given", "NL": "4 to 6 years"}, "note": "Brazil's handbook says to stay watchful but not to react to the tantrum by talking, shouting or hitting, and to wait calmly until the child calms down. The Spanish Paediatric Association describes both: one of its pages says to stay with the child calmly and with affection, another to leave the child alone in a room for a while."},
  {"id": "T9", "section": "tantrum", "text": "When the tantrum is over, comfort your child, for example with a hug.", "says": {"RCN": ["rcn-tantrums", "rcn-calm-down"], "NL": ["nji-kleuter-emotionele-ontwikkeling"], "AEP": ["aep-rabietas-comprender"]}, "range": {"NL": "4 to 6 years", "AEP": "no age given"}},
  {"id": "T7a", "section": "tantrum", "text": "Don't try to reason or argue with your child in the middle of a tantrum.", "says": {"RCN": ["rcn-tantrums"], "AEP": ["aep-rabietas-comprender"], "1177": ["se-1177-utbrott"]}, "range": {"AEP": "no age given"}},
  {"id": "T7b", "section": "tantrum", "text": "Once your child is calm, talk with them about what happened and how they felt.", "says": {"HSE": ["hse-behaviour-problems"], "RCN": ["rcn-calm-down"], "1177": ["se-1177-utbrott"], "KH": ["kidshealth-tantrums"]}, "range": {"HSE": "no age given"}},
  {"id": "B1", "section": "others", "text": "If your child hits or hurts someone, step in straight away and make clear calmly that it isn't OK.", "says": {"HSE": ["hse-child-bites"], "AAP": ["aap-aggressive-behavior", "aap-social-preschool"], "RCN": ["rcn-preschool-friendships", "rcn-redirecting"], "AEP": ["aep-comportamiento"]}, "range": {"HSE": "no age given", "AEP": "no age given"}},
  {"id": "B4", "section": "others", "text": "Stay close when your child plays with other children, and be ready to step in.", "says": {"HSE": ["hse-child-bites"], "AAP": ["aap-aggressive-behavior"], "RCN": ["rcn-sharing", "rcn-preschool-friendships"]}, "range": {"HSE": "no age given"}},
  {"id": "B5", "section": "others", "text": "Help your child find words for their feelings and other safe ways to show anger.", "says": {"HSE": ["hse-child-bites"], "AAP": ["aap-aggressive-behavior", "aap-social-preschool"], "RCN": ["rcn-calm-down"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-tantrums"]}, "range": {"HSE": "no age given"}},
  {"id": "P12a", "section": "others", "text": "When children play together, be there to help, for example to sort out arguments over toys.", "says": {"HSE": ["hse-development-2-5y"], "AAP": ["aap-social-preschool"], "RCN": ["rcn-sharing"]}},
  {"id": "F3", "section": "others", "text": "Talk about other people's feelings, and help your child see things from another child's point of view.", "says": {"AAP": ["aap-growing-independence", "aap-social-preschool"], "RCN": ["rcn-good-behaviour-tips", "rcn-preschool-friendships"], "NL": ["nji-kleuter-emotionele-ontwikkeling", "nji-kleuter-vriendschap"]}, "range": {"NL": "4 to 6 years"}},
  {"id": "D1", "section": "limits", "text": "Never smack or hit your child.", "says": {"NHS": ["nhs-behaviour-problems"], "AAP": ["aap-spanking", "aap-disciplining-your-child"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-discipline", "rcn-smacking", "rcn-preschooler-behaviour", "rcn-consequences"], "1177": ["se-1177-utbrott", "se-1177-arg-pa-barn"], "HNZ": ["healthnz-he7012"], "BR": ["br-caderneta-crianca-7ed"], "UNICEF": ["unicef-discipline"]}, "safety": true, "range": {"AAP": "no age given", "CPS": "no age given", "UNICEF": "no age given"}, "detail": {"HNZ": "Never shake, hit or smack your child. If you feel you might lose control, ask for help."}},
  {"id": "D4s", "section": "limits", "text": "Don't shout at your child: it doesn't help and can make things worse.", "says": {"AAP": ["aap-disciplining-your-child"], "RCN": ["rcn-consequences"], "AEP": ["aep-rabietas-comprender"], "1177": ["se-1177-utbrott", "se-1177-arg-pa-barn"], "BR": ["br-caderneta-crianca-7ed"], "UNICEF": ["unicef-discipline"]}, "range": {"AAP": "no age given", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "D4t", "section": "limits", "text": "Don't threaten, shame or insult your child.", "says": {"AAP": ["aap-spanking", "aap-emotional-preschool"], "CPS": ["cps-positive-discipline", "cps-self-esteem"], "RCN": ["rcn-consequences"], "AEP": ["aep-rabietas-nino-pequeno"], "1177": ["se-1177-arg-pa-barn"]}, "range": {"CPS": "no age given", "AEP": "no age given"}},
  {"id": "D2", "section": "limits", "text": "Bodies differ on time-out (a few minutes away from others in a quiet, safe place) for children of this age.", "says": {"HSE": ["hse-behaviour-problems"], "AAP": ["aap-time-outs", "aap-aggressive-behavior"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-discipline", "rcn-redirecting", "rcn-smacking", "rcn-time-out", "rcn-consequences"], "AEP": ["aep-rabietas-nino-pequeno"], "1177": ["se-1177-utbrott"]}, "differ": [{"text": "Avoid time-out.", "bodies": ["HSE", "1177"]}, {"text": "A short time-out can be used, for serious behaviour or after other approaches.", "bodies": ["AAP", "CPS", "RCN", "AEP"]}], "range": {"HSE": "no age given", "CPS": "no age given", "AEP": "no age given"}, "detail": {"HSE": "Time out and the naughty step are strategies to avoid: they may only make your child feel isolated and rejected.", "AAP": "A time-out can help a child cool down, as a last resort: 1 minute for each year of age. Time-outs can be used too much.", "CPS": "Only after you've tried other forms of positive discipline, and never under the age of 3. It should be short, in a safe, quiet spot.", "RCN": "Quiet time and time-out work well for children aged 3 to 6. Use time-out only for dangerous or serious behaviour, for 2 to 3 minutes.", "AEP": "When a tantrum is intense: leave the child alone in a room without distractions for about 5 to 10 minutes, which can be lengthened if it goes on; not as a punishment but to help everyone calm down.", "1177": "Don't use time-out or a shame corner; never without guidance and support from, for example, a child psychiatry clinic. Never leave a child under about 6 alone in a room when they are upset."}},
  {"id": "D8", "section": "limits", "text": "If you use a consequence, keep it simple and make sure it makes sense to your child (agreed for 4-year-olds).", "says": {"AAP": ["aap-growing-independence"], "RCN": ["rcn-consequences"]}, "range": {"AAP": "4 to 6 years"}},
  {"id": "B6", "section": "limits", "text": "Make it clear that it is the behaviour you don't accept, not your child.", "says": {"RCN": ["rcn-time-out"], "UNICEF": ["unicef-discipline"]}, "range": {"UNICEF": "no age given"}},
  {"id": "D5", "section": "limits", "text": "If you lose your temper, say sorry to your child.", "says": {"HSE": ["hse-behaviour-problems", "hse-development-2-5y"], "AAP": ["aap-disciplining-your-child"], "RCN": ["rcn-smacking"], "1177": ["se-1177-utbrott", "se-1177-arg-pa-barn"]}, "range": {"AAP": "no age given"}},
  {"id": "F4", "section": "limits", "text": "Keep your expectations realistic: your child is still learning self-control and rules.", "says": {"HSE": ["hse-development-2-5y"], "1177": ["se-1177-utbrott"], "HNZ": ["healthnz-he7012"], "BR": ["br-caderneta-crianca-7ed"], "UNICEF": ["unicef-discipline"]}, "range": {"UNICEF": "no age given"}},
  {"id": "F1", "section": "feelings", "text": "Put feelings into words for your child in everyday moments, such as 'you're cross' or 'you're happy'.", "says": {"HSE": ["hse-child-bites", "hse-development-2-5y"], "AAP": ["aap-shape-behavior"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-connecting-preschooler"], "NL": ["nji-kleuter-emotionele-ontwikkeling"], "AEP": ["aep-rabietas-comprender"]}, "range": {"AAP": "no age given", "CPS": "no age given", "NL": "4 to 6 years", "AEP": "no age given"}},
  {"id": "F2", "section": "feelings", "text": "Let your child know that all feelings are allowed, including anger and sadness.", "says": {"HSE": ["hse-development-2-5y"], "AAP": ["aap-growing-independence", "aap-social-preschool"], "RCN": ["rcn-calm-down"], "HNZ": ["healthnz-he7012"], "BR": ["br-caderneta-crianca-7ed"]}},
  {"id": "FO1", "section": "feelings", "text": "Talk about your own feelings and your day with your child (agreed for 4-year-olds).", "says": {"AAP": ["aap-growing-independence"], "RCN": ["rcn-emotions-play-preschoolers"], "NL": ["nji-kleuter-emotionele-ontwikkeling"]}, "range": {"AAP": "4 to 6 years", "NL": "4 to 6 years"}},
  {"id": "TK1", "section": "feelings", "text": "Make time to listen to your child and talk together.", "says": {"AAP": ["aap-growing-independence"], "RCN": ["rcn-connecting-preschooler"], "HNZ": ["healthnz-he7012"]}, "range": {"AAP": "4 to 6 years"}},
  {"id": "FE1", "section": "fears", "text": "Fears and worries, such as fear of the dark or of being apart from you, are a normal part of development.", "says": {"CPS": ["cps-children-and-fears"], "RCN": ["rcn-preschooler-behaviour"]}},
  {"id": "FE2", "section": "fears", "text": "Take your child's fears seriously and acknowledge them; never make fun of them.", "says": {"CPS": ["cps-children-and-fears"], "RCN": ["rcn-preschooler-behaviour"]}},
  {"id": "FE3", "section": "fears", "text": "Help your child face a fear gently and step by step; don't force them.", "says": {"CPS": ["cps-children-and-fears"], "RCN": ["rcn-preschooler-behaviour"]}, "range": {"CPS": "no age given"}},
  {"id": "FE4", "section": "fears", "text": "Get advice if fears or worries start to get in the way of everyday life.", "says": {"CPS": ["cps-children-and-fears"], "RCN": ["rcn-preschooler-behaviour"]}, "range": {"CPS": "no age given"}},
  {"id": "Y1", "section": "yourself", "text": "If you feel you might lose control, put your child somewhere safe and step away for a few minutes to calm down.", "says": {"HSE": ["hse-behaviour-problems"], "AAP": ["aap-disciplining-your-child", "aap-time-outs"], "RCN": ["rcn-smacking"], "1177": ["se-1177-utbrott", "se-1177-arg-pa-barn"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}},
  {"id": "Y1x", "section": "yourself", "text": "If you feel very angry, calm down first before you deal with your child's behaviour.", "says": {"NL": ["nji-kleuter-structuur-grenzen"], "1177": ["se-1177-utbrott"], "HNZ": ["healthnz-he7012"]}, "range": {"NL": "4 to 6 years"}},
  {"id": "Y4", "section": "yourself", "text": "Look after yourself and make time for things you enjoy.", "says": {"RCN": ["rcn-positive-behaviour"], "NL": ["nji-kleuter-zelfbeeld"], "UNICEF": ["unicef-discipline"]}, "range": {"NL": "4 to 6 years", "UNICEF": "no age given"}},
  {"id": "Y2", "section": "yourself", "text": "Talk to other parents, friends or family, and ask for help when you need it.", "says": {"NHS": ["nhs-behaviour-problems"], "HSE": ["hse-behaviour-problems"], "RCN": ["rcn-smacking", "rcn-preschooler-behaviour"], "1177": ["se-1177-utbrott", "se-1177-arg-pa-barn"], "KH": ["kidshealth-tantrums"]}, "range": {"HSE": "no age given"}},
  {"id": "H1", "section": "help", "text": "Talk to your doctor or child health nurse if you are worried about your child's behaviour or are finding it hard to cope.", "says": {"NHS": ["nhs-behaviour-problems"], "CPS": ["cps-positive-discipline", "cps-self-esteem"], "RCN": ["rcn-discipline", "rcn-smacking", "rcn-self-regulation", "rcn-preschooler-behaviour"], "1177": ["se-1177-utbrott"], "KH": ["kidshealth-tantrums"]}, "range": {"CPS": "no age given"}},
  {"id": "H2", "section": "help", "text": "Get advice if hitting or other aggressive behaviour carries on or gets worse.", "says": {"HSE": ["hse-child-bites"], "AAP": ["aap-aggressive-behavior"], "1177": ["se-1177-utbrott"]}, "range": {"HSE": "no age given"}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "expect", theme: "normal", title: "Behaviour and feelings", intro: "What bodies describe as usual between the third and fifth birthdays. Ages are given where a body's page is only about part of that time." },
  { id: "prevent", theme: "behaviour", title: "Day to day: heading off trouble", intro: "Ways bodies suggest to make difficult moments less likely." },
  { id: "tantrum", theme: "behaviour", title: "During and after a tantrum" },
  { id: "others", theme: "behaviour", title: "Hitting, sharing and getting on with others" },
  { id: "limits", theme: "behaviour", title: "Limits and discipline", intro: "Bodies agree on what not to do. They differ on time-out." },
  { id: "feelings", theme: "behaviour", title: "Helping with feelings" },
  { id: "fears", theme: "calming", title: "Fears and worries" },
  { id: "yourself", theme: "yourself", title: "When it gets too much" },
  { id: "help", theme: "help", title: "Behaviour" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [
  {"section": "help", "kind": "conditions", "says": {"NHS": ["nhs-autism-signs-children", "nhs-adhd-children"], "HSE": ["hse-autism-in-children"], "AAP": ["aap-early-signs-autism", "aap-early-signs-adhd"], "CPS": ["cps-autism", "cps-anxiety"], "RCN": ["rcn-early-signs-autism", "rcn-mental-health-3-8"], "KH": ["kidshealth-autism-signs", "kidshealth-adhd"]}},
];

/** This topic, for the age page (themes.ts, and the 3–5 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "behaviour", title: "Behaviour and emotions", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [36, 60];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N1": {"RCN": [[36, 60]], "AEP": [null], "1177": [[24, 156]], "BR": [[0, 72], [18, 72]], "KH": [[12, 60]]},
  "N2": {"HSE": [null], "AEP": [null], "1177": [[24, 156]], "BR": [[0, 72]], "KH": [[12, 60]]},
  "N13": {"HSE": [null], "RCN": [[36, 60], [36, 96]], "NL": [[48, 72]]},
  "N3": {"NHS": [[12, 60]], "HSE": [null], "CPS": [null], "RCN": [[12, 216], [18, 144], [36, 96]], "AEP": [null], "1177": [[24, 156]]},
  "N4": {"HSE": [[36, 60]], "RCN": [[36, 60]], "1177": [[24, 156]], "KH": [[12, 60]]},
  "N12": {"HSE": [null], "RCN": [[12, 72]], "AEP": [null], "1177": [[24, 156]]},
  "N6": {"HSE": [[24, 60]], "RCN": [[36, 60]], "AEP": [null], "BR": [[0, 72]]},
  "N5a": {"HSE": [null], "AAP": [[12, 60]]},
  "N7b": {"AAP": [[36, 60]], "RCN": [[36, 60]]},
  "N8": {"NHS": [[12, 60]], "HSE": [null], "1177": [[0, 156]]},
  "N11": {"CPS": [null], "AEP": [null], "1177": [[24, 156]]},
  "N15": {"AAP": [[36, 60]], "RCN": [[36, 60]], "NL": [[48, 72]]},
  "P4": {"NHS": [[12, 60]], "HSE": [[24, 60], null], "AAP": [[12, 60], null], "CPS": [null], "RCN": [[12, 96], [12, 216], [36, 60], [36, 96]], "NL": [[48, 72]], "AEP": [null], "1177": [[24, 156]], "HNZ": [[36, 60]], "BR": [[18, 72]], "UNICEF": [null]},
  "P4s": {"NHS": [[12, 60]], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[12, 216]]},
  "P4e": {"AAP": [[48, 72]], "CPS": [null], "NL": [[48, 72]]},
  "P5a": {"HSE": [[24, 60], null], "AAP": [[12, 60], null], "CPS": [null], "RCN": [[36, 60]], "NL": [[48, 72]], "AEP": [null]},
  "P5c": {"NHS": [[12, 60]], "HSE": [[24, 60]], "CPS": [null], "NL": [[48, 72]], "HNZ": [[36, 60]], "UNICEF": [null]},
  "P5b": {"NHS": [[12, 60]], "HSE": [null], "RCN": [[18, 144]]},
  "P13": {"RCN": [[12, 96]], "HNZ": [[36, 60]]},
  "P3": {"HSE": [[24, 60]], "AAP": [[36, 60]], "CPS": [null], "RCN": [[36, 60]], "NL": [[48, 72]], "KH": [[12, 60]]},
  "P8": {"HSE": [[24, 60], null], "AAP": [null], "RCN": [[12, 96]], "AEP": [null], "1177": [[24, 156]]},
  "P2": {"HSE": [[24, 60], null], "AAP": [[48, 72]], "RCN": [[36, 60]], "NL": [[48, 72]], "1177": [[0, 156], [24, 156]], "KH": [[12, 60]]},
  "P1": {"HSE": [null], "RCN": [[12, 96], [12, 216], [18, 144], [24, 72], [36, 60]], "AEP": [null], "1177": [[0, 156]], "KH": [[12, 60]]},
  "P6": {"AAP": [[12, 60]], "RCN": [[24, 72]], "UNICEF": [null]},
  "P11a": {"HSE": [[24, 60]], "AAP": [[12, 60]], "CPS": [null], "RCN": [[12, 96], [36, 60]], "NL": [[48, 72]], "1177": [[24, 156]], "HNZ": [[36, 60]], "UNICEF": [null]},
  "P11b": {"NHS": [[12, 60]], "AAP": [null], "NL": [[48, 72]], "1177": [[24, 156]]},
  "P15": {"CPS": [null], "RCN": [[12, 96]], "1177": [[24, 156]], "HNZ": [[36, 60]]},
  "P7": {"HSE": [[24, 60], null], "AAP": [[12, 60], [36, 60], null], "CPS": [null], "RCN": [[12, 96]], "AEP": [null], "HNZ": [[36, 60]], "BR": [[0, 72]], "KH": [[12, 60]]},
  "P10": {"NHS": [[12, 60]], "AAP": [[12, 60]]},
  "P14": {"AAP": [null], "RCN": [[12, 96]], "AEP": [null], "HNZ": [[36, 60]]},
  "P22": {"HNZ": [[36, 60]], "UNICEF": [null]},
  "SE1": {"AAP": [[48, 72]], "CPS": [null], "NL": [[48, 72]]},
  "IN1": {"HSE": [[24, 60]], "AAP": [[48, 72]], "NL": [[48, 72]]},
  "T1": {"HSE": [null], "CPS": [null], "RCN": [[12, 72], [18, 144], [36, 96]], "NL": [[48, 72]], "AEP": [null], "1177": [[24, 156]], "BR": [[18, 72]], "UNICEF": [null], "KH": [[12, 60]]},
  "T3": {"RCN": [[12, 72], [36, 96]], "NL": [[48, 72]], "AEP": [null], "1177": [[0, 156], [24, 156]], "KH": [[12, 60]]},
  "T2": {"RCN": [[12, 72]], "AEP": [null], "BR": [[18, 72]]},
  "T4": {"HSE": [null], "CPS": [null], "RCN": [[12, 72], [18, 144], [36, 96]], "NL": [[48, 72]], "AEP": [null], "1177": [[0, 156]], "KH": [[12, 60]]},
  "T5a": {"HSE": [null], "RCN": [[12, 72], [36, 96]], "NL": [[48, 72]], "1177": [[0, 72], [24, 156]]},
  "T9": {"RCN": [[12, 72], [36, 96]], "NL": [[48, 72]], "AEP": [null]},
  "T7a": {"RCN": [[12, 72]], "AEP": [null], "1177": [[24, 156]]},
  "T7b": {"HSE": [null], "RCN": [[36, 96]], "1177": [[24, 156]], "KH": [[36, 60]]},
  "B1": {"HSE": [null], "AAP": [[12, 60], [36, 60]], "RCN": [[24, 72], [36, 60]], "AEP": [null]},
  "B4": {"HSE": [null], "AAP": [[12, 60]], "RCN": [[12, 96], [36, 60]]},
  "B5": {"HSE": [null], "AAP": [[12, 60], [36, 60]], "RCN": [[36, 96]], "HNZ": [[36, 60]], "KH": [[12, 60]]},
  "P12a": {"HSE": [[24, 60]], "AAP": [[36, 60]], "RCN": [[12, 96]]},
  "F3": {"AAP": [[36, 60], [48, 72]], "RCN": [[12, 96], [36, 60]], "NL": [[48, 72]]},
  "D1": {"NHS": [[12, 60]], "AAP": [null], "CPS": [null], "RCN": [[3, 96], [18, 144], [36, 60], [36, 96]], "1177": [[0, 156], [24, 156]], "HNZ": [[36, 60]], "BR": [[0, 72]], "UNICEF": [null]},
  "D4s": {"AAP": [null], "RCN": [[36, 96]], "AEP": [null], "1177": [[0, 156], [24, 156]], "BR": [[0, 72]], "UNICEF": [null]},
  "D4t": {"AAP": [[36, 60], null], "CPS": [null], "RCN": [[36, 96]], "AEP": [null], "1177": [[0, 156]]},
  "D2": {"HSE": [null], "AAP": [[12, 60], [24, 72]], "CPS": [null], "RCN": [[18, 144], [24, 72], [36, 72], [36, 96]], "AEP": [null], "1177": [[24, 156]]},
  "D8": {"AAP": [[48, 72]], "RCN": [[36, 96]]},
  "B6": {"RCN": [[36, 96]], "UNICEF": [null]},
  "D5": {"HSE": [[24, 60], null], "AAP": [null], "RCN": [[18, 144]], "1177": [[0, 156], [24, 156]]},
  "F4": {"HSE": [[36, 60]], "1177": [[24, 156]], "HNZ": [[36, 60]], "BR": [[0, 72]], "UNICEF": [null]},
  "F1": {"HSE": [[24, 60], null], "AAP": [null], "CPS": [null], "RCN": [[36, 60]], "NL": [[48, 72]], "AEP": [null]},
  "F2": {"HSE": [[24, 60]], "AAP": [[36, 60], [48, 72]], "RCN": [[36, 96]], "HNZ": [[36, 60]], "BR": [[0, 72]]},
  "FO1": {"AAP": [[48, 72]], "RCN": [[36, 60]], "NL": [[48, 72]]},
  "TK1": {"AAP": [[48, 72]], "RCN": [[36, 60]], "HNZ": [[36, 60]]},
  "FE1": {"CPS": [[24, 60], null], "RCN": [[36, 60]]},
  "FE2": {"CPS": [[24, 60]], "RCN": [[36, 60]]},
  "FE3": {"CPS": [null], "RCN": [[36, 60]]},
  "FE4": {"CPS": [null], "RCN": [[36, 60]]},
  "Y1": {"HSE": [null], "AAP": [null], "RCN": [[18, 144]], "1177": [[0, 156], [24, 156]]},
  "Y1x": {"NL": [[48, 72]], "1177": [[24, 156]], "HNZ": [[36, 60]]},
  "Y4": {"RCN": [[12, 192]], "NL": [[48, 72]], "UNICEF": [null]},
  "Y2": {"NHS": [[12, 60]], "HSE": [null], "RCN": [[18, 144], [36, 60]], "1177": [[0, 156], [24, 156]], "KH": [[12, 60]]},
  "H1": {"NHS": [[12, 60]], "CPS": [null], "RCN": [[3, 96], [12, 216], [18, 144], [36, 60]], "1177": [[0, 60], [24, 156]], "KH": [[12, 60]]},
  "H2": {"HSE": [null], "AAP": [[12, 60]], "1177": [[24, 156]]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [

];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {

};
// Points whose agreement holds for only part of 3 to 5 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"P4e": {"from": 48, "to": 60, "words": "agreed for 4-year-olds"}, "SE1": {"from": 48, "to": 60, "words": "agreed for 4-year-olds"}, "IN1": {"from": 48, "to": 60, "words": "agreed for 4-year-olds"}, "D8": {"from": 48, "to": 60, "words": "agreed for 4-year-olds"}, "FO1": {"from": 48, "to": 60, "words": "agreed for 4-year-olds"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aep-rabietas-nino-pequeno", body: "AEP", flag: "no date shown" },
  { ref: "aep-rabietas-comprender", body: "AEP", flag: "no date shown" },
  { ref: "aep-comportamiento", body: "AEP", flag: "no date shown" },
  { ref: "unicef-discipline", body: "UNICEF", flag: "no date shown" },
  { ref: "aap-emotional-preschool", body: "AAP", flag: "last updated 2 Nov. 2009: older than 10 years" },
  { ref: "aap-growing-independence", body: "AAP", flag: "last updated 2 Nov. 2009: older than 10 years" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 10 Dec 2026; ledger: project file parenting/3-5y/owner-copies-3-5y.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
