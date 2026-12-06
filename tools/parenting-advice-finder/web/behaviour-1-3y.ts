// Behaviour and emotions, 1–3 years (first to third birthday): what public health and professional bodies advise
// parents on tantrums, biting and hitting, limits and discipline, feelings, and separation.
// 6 Dec 2026: FIRST PASS by Claude (Fable 5.2, high effort) under the owner's delegation of parenting review calls
// (5 Dec 2026); INDEPENDENT CHECK by a separate session (Fable 5.2, 6 Dec 2026; project file
// parenting/1-3y/behaviour-1-3y-independent-check.md), applied the same day by Claude (Opus 5.5). Not on any page.
// Two questions from the check wait for the owner (source rules): whether Ireland's HSE tantrum page, which repeats
// 30 of its 75 sentences from the NHS page, counts separately where the sentences match (N5b, B2 and P10 rest on
// shared sentences), and whether the AAP pages excerpted from a single-author book (aap-temper-tantrums,
// aap-separation-anxiety) count as AAP advice. Until then they are counted as in earlier bands.
// Every tick was matched by program to the owner's copy; the exact words are in the project file
// parenting/1-3y/behaviour-1-3y-first-pass-quotes.md. Brazil's handbook was matched against the Google Drive text view
// of the owner's copy, which is over the connector's download limit, so that read is not checked against its
// checksum. This file is generated: change parenting/1-3y/scripts/build_behaviour.py (project files), not this file.
// Age rule for this band (to be recorded in ../DECISIONS.md): a page counts if its age range covers all of 1–3
// years, lies wholly inside it, starts inside it and runs past the third birthday, or starts before the first
// birthday and runs through the band. A page's own label sets its range (Raising Children Network prints "Suitable
// for ..." above each title); a sentence saying when tantrums usually start does not narrow a page written for
// toddlers. A page with no age counts as "no age given", with the site's filing shown where it has one.
// Safeguard for wide bands (owner's decision, 6 Dec 2026): bodies count together on a label only if their age
// ranges share an age, and a point states the age when the advice is for only part of 1 to 3 years. As applied here:
// (1) all bodies counted on a point share at least one month of age, chosen as the month where most bodies overlap;
// a body whose pages don't cover it isn't counted on that point (NOT_COUNTED); (2) a page with no age doesn't limit a
// body; (3) a point's text states the age, as "(agreed for ...)" or in its wording, when in some part of 1–3 years
// fewer than two bodies with a page for that age say it (one for a safety point; two on each side of a "Bodies
// differ" point): AGE_STATED. SPANS holds the months, and the test checks all three.
// Calls (for ../DECISIONS.md): two "Bodies differ" points, T5 (stay close v don't react and wait, from 18 months:
// Raising Children Network, 1177, Santé publique France v AAP, Health New Zealand, Brazil, Singapore's HPB; the NHS,
// HSE, Netherlands and Spain describe both and are in the note) and D2 (time-out, for 2-year-olds only, because under
// 2 one side has a single body). Holding a child during a tantrum (T6) is not shown (see the quotes file). Santé
// publique France's page gives no ages (filed under 9 months to 2 years); the Dutch "dreumes" page gives no ages and
// is read as 1 to 2 years. Not shown: consequences, fears, teething and biting, and single-body lines.
// Limits: Taiwan's handbook has nothing on toddler behaviour in its health-education section; Uruguay's and Japan's
// pages stop at 1 year.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "NL" | "SST"
  | "AEP" | "SPF" | "NZFH" | "1177" | "HNZ" | "BR" | "HPB" | "UNICEF";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-temper-tantrums", "nhs-behaviour-problems", "nhs-toddler-emotions", "nhs-separation-anxiety"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-temper-tantrums", "hse-child-bites", "hse-behaviour-problems", "hse-development-1-2y", "hse-development-2-5y", "hse-separation-anxiety"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-temper-tantrums", "aap-disciplining-your-child", "aap-time-outs", "aap-shape-behavior", "aap-spanking", "aap-aggressive-behavior", "aap-emotional-1y", "aap-emotional-2y", "aap-social-1y", "aap-social-2y", "aap-separation-anxiety"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-positive-discipline", "cps-busy-toddler"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-tantrums", "rcn-biting", "rcn-discipline", "rcn-time-in", "rcn-redirecting", "rcn-good-behaviour-tips", "rcn-smacking", "rcn-praise", "rcn-self-regulation", "rcn-sharing", "rcn-separation-anxiety"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-peuter-driftbuien", "nji-peuter-peuterpuberteit", "nji-peuter-regels-grenzen", "nji-peuter-emotionele-ontwikkeling", "nji-dreumes-emotionele-ontwikkeling", "nji-peuter-sociale-ontwikkeling", "nji-peuter-zelfsturing"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: [] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-rabietas-nino-pequeno", "aep-rabietas-comprender", "aep-comportamiento"] },
  { code: "SPF", name: "Santé publique France", country: "France", refs: ["spf-poser-des-limites"] },
  { code: "NZFH", name: "National Centre for Early Prevention", country: "Germany", refs: ["nzfh-autonomiephase"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-utbrott", "se-1177-arg-pa-barn", "se-1177-utveckling-1-2-ar", "se-1177-utveckling-2-3-ar"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012"] },
  { code: "BR", name: "Ministry of Health (Ministério da Saúde)", country: "Brazil", refs: ["br-caderneta-crianca-7ed"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-coping-2-year-old", "hpb-toddler-19-24m"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-discipline"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "SST", "AEP", "SPF", "NZFH", "1177", "BR"];

export type Section = "expect" | "prevent" | "tantrum" | "hurting" | "limits" | "feelings" | "apart" | "yourself" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project file parenting/1-3y/scripts/build_behaviour.py): one point per line.
export const POINTS: Point[] = [
  {"id": "N1", "section": "expect", "text": "Tantrums are common in toddlers and are a normal part of their development.", "says": {"NHS": ["nhs-temper-tantrums", "nhs-toddler-emotions"], "HSE": ["hse-temper-tantrums"], "AAP": ["aap-temper-tantrums"], "RCN": ["rcn-tantrums"], "NL": ["nji-peuter-driftbuien", "nji-peuter-sociale-ontwikkeling"], "AEP": ["aep-rabietas-nino-pequeno", "aep-rabietas-comprender"], "NZFH": ["nzfh-autonomiephase"], "1177": ["se-1177-utbrott"], "HNZ": ["healthnz-he7012"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"NL": "1½ to 4 years", "AEP": "especially 2 to 3 years", "1177": "mainly 2 to 12 years", "HNZ": "2 to 3 years"}, "detail": {"NHS": "Usually start at around 18 months.", "HSE": "May show from 12 to 18 months, and may continue until age 3 or older.", "AAP": "Happen most between ages 1 and 3.", "NL": "Mostly between 1½ and 4 years.", "AEP": "Especially between 2 and 3 years (one page) or 2 and 4 years (another).", "NZFH": "Most children start at about 1½ years."}},
  {"id": "N2", "section": "expect", "text": "Tantrums happen because toddlers have strong feelings that they can't yet manage or put into words.", "says": {"NHS": ["nhs-temper-tantrums", "nhs-toddler-emotions"], "HSE": ["hse-temper-tantrums", "hse-behaviour-problems"], "AAP": ["aap-disciplining-your-child", "aap-emotional-2y"], "RCN": ["rcn-tantrums", "rcn-time-in", "rcn-self-regulation"], "NL": ["nji-peuter-driftbuien", "nji-peuter-sociale-ontwikkeling"], "AEP": ["aep-rabietas-comprender"], "NZFH": ["nzfh-autonomiephase"], "1177": ["se-1177-utbrott", "se-1177-utveckling-2-3-ar"], "BR": ["br-caderneta-crianca-7ed"], "HPB": ["hpb-coping-2-year-old"]}, "range": {"NL": "1½ to 4 years", "AEP": "especially 2 to 4 years", "1177": "mainly 2 to 12 years", "HPB": "2-year-olds"}},
  {"id": "N3", "section": "expect", "text": "A tantrum is more likely when a child is tired or hungry.", "says": {"NHS": ["nhs-temper-tantrums", "nhs-behaviour-problems"], "HSE": ["hse-temper-tantrums", "hse-behaviour-problems"], "AAP": ["aap-disciplining-your-child"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-tantrums", "rcn-smacking", "rcn-self-regulation"], "AEP": ["aep-rabietas-comprender"], "NZFH": ["nzfh-autonomiephase"], "1177": ["se-1177-utbrott"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-coping-2-year-old"]}, "range": {"CPS": "no age given", "AEP": "especially 2 to 4 years", "1177": "mainly 2 to 12 years", "HNZ": "2 to 3 years", "HPB": "2-year-olds"}, "note": "Germany's National Centre for Early Prevention and Singapore's Health Promotion Board mention tiredness only."},
  {"id": "N4", "section": "expect", "text": "Tantrums usually become less frequent as children get older.", "says": {"NHS": ["nhs-temper-tantrums", "nhs-toddler-emotions"], "HSE": ["hse-temper-tantrums"], "AAP": ["aap-temper-tantrums"], "RCN": ["rcn-tantrums"], "NL": ["nji-peuter-driftbuien", "nji-peuter-peuterpuberteit"], "NZFH": ["nzfh-autonomiephase"], "1177": ["se-1177-utbrott"]}, "range": {"NL": "1½ to 4 years", "1177": "mainly 2 to 12 years"}, "detail": {"NHS": "By the age of 4, tantrums are far less common.", "AAP": "They tend to get better after the age of 3.", "NL": "From the third year (after the second birthday) they happen less and less often for most children.", "NZFH": "Usually less intense between the second and third birthdays, and rarer after the third."}},
  {"id": "N12", "section": "expect", "text": "Your child is not having a tantrum on purpose or to upset you.", "says": {"RCN": ["rcn-tantrums"], "NL": ["nji-peuter-regels-grenzen", "nji-dreumes-emotionele-ontwikkeling"], "AEP": ["aep-rabietas-comprender"], "SPF": ["spf-poser-des-limites"], "NZFH": ["nzfh-autonomiephase"], "1177": ["se-1177-utbrott"]}, "range": {"AEP": "especially 2 to 4 years", "SPF": "no ages given; filed under 9 months to 2 years", "1177": "mainly 2 to 12 years"}},
  {"id": "N6", "section": "expect", "text": "Testing limits and wanting to do things for themselves is a normal part of becoming independent.", "says": {"HSE": ["hse-temper-tantrums", "hse-development-1-2y", "hse-development-2-5y"], "AAP": ["aap-disciplining-your-child", "aap-emotional-1y", "aap-emotional-2y"], "NL": ["nji-peuter-driftbuien", "nji-peuter-peuterpuberteit", "nji-peuter-regels-grenzen"], "AEP": ["aep-rabietas-nino-pequeno"], "HNZ": ["healthnz-he7012"], "BR": ["br-caderneta-crianca-7ed"], "HPB": ["hpb-coping-2-year-old"]}, "range": {"NL": "1½ to 4 years", "AEP": "especially 2 to 3 years", "HNZ": "2 to 3 years", "HPB": "2-year-olds"}},
  {"id": "N5a", "section": "expect", "text": "Biting, hitting or pushing is common in toddlers.", "says": {"NHS": ["nhs-temper-tantrums"], "HSE": ["hse-temper-tantrums", "hse-child-bites"], "AAP": ["aap-aggressive-behavior", "aap-emotional-2y", "aap-social-1y"], "RCN": ["rcn-biting"], "NL": ["nji-peuter-peuterpuberteit"]}, "range": {"NL": "2 to 4 years"}},
  {"id": "N5b", "section": "expect", "text": "Biting or hitting at this age doesn't mean your child will grow up to be aggressive.", "says": {"NHS": ["nhs-temper-tantrums"], "HSE": ["hse-temper-tantrums"]}},
  {"id": "N7", "section": "expect", "text": "Toddlers are not yet able to share or take turns reliably.", "says": {"HSE": ["hse-development-1-2y", "hse-development-2-5y"], "AAP": ["aap-emotional-1y", "aap-social-1y", "aap-social-2y"], "CPS": ["cps-busy-toddler", "cps-positive-discipline"], "RCN": ["rcn-sharing"], "NL": ["nji-peuter-sociale-ontwikkeling"], "1177": ["se-1177-utveckling-2-3-ar"], "HPB": ["hpb-coping-2-year-old"]}, "range": {"CPS": "no age given", "NL": "2-year-olds", "1177": "2 to 3 years", "HPB": "2-year-olds"}},
  {"id": "N9", "section": "expect", "text": "Quick changes of mood are normal in 2-year-olds.", "says": {"AAP": ["aap-emotional-2y"], "NL": ["nji-peuter-peuterpuberteit"], "1177": ["se-1177-utveckling-1-2-ar", "se-1177-utveckling-2-3-ar"]}, "range": {"AAP": "2-year-olds", "NL": "2 to 4 years"}, "note": "Sweden's 1177 says the same about 1-year-olds."},
  {"id": "N8", "section": "expect", "text": "A big change, such as a new baby, moving house or starting childcare, can affect a child's behaviour.", "says": {"NHS": ["nhs-behaviour-problems"], "HSE": ["hse-behaviour-problems"], "1177": ["se-1177-arg-pa-barn"]}, "range": {"HSE": "no age given"}},
  {"id": "N11", "section": "expect", "text": "Difficult behaviour is often a young child's way of telling you something.", "says": {"CPS": ["cps-positive-discipline"], "AEP": ["aep-rabietas-nino-pequeno", "aep-comportamiento"], "1177": ["se-1177-utbrott"]}, "range": {"CPS": "no age given", "AEP": "no age given", "1177": "mainly 2 to 12 years"}},
  {"id": "P4", "section": "prevent", "text": "Notice when your child behaves well and praise them for it.", "says": {"NHS": ["nhs-behaviour-problems"], "HSE": ["hse-behaviour-problems", "hse-child-bites", "hse-development-1-2y", "hse-development-2-5y"], "AAP": ["aap-temper-tantrums", "aap-disciplining-your-child", "aap-shape-behavior", "aap-aggressive-behavior", "aap-emotional-2y"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-good-behaviour-tips", "rcn-praise"], "NL": ["nji-peuter-driftbuien", "nji-peuter-peuterpuberteit", "nji-peuter-regels-grenzen", "nji-peuter-sociale-ontwikkeling"], "AEP": ["aep-comportamiento"], "1177": ["se-1177-utbrott", "se-1177-utveckling-1-2-ar"], "HNZ": ["healthnz-he7012"], "BR": ["br-caderneta-crianca-7ed"], "HPB": ["hpb-coping-2-year-old"], "UNICEF": ["unicef-discipline"]}, "range": {"CPS": "no age given", "NL": "1½ to 4 years", "AEP": "no age given", "BR": "from 1½ years", "HPB": "2-year-olds", "UNICEF": "no age given"}},
  {"id": "P4s", "section": "prevent", "text": "When you praise, say exactly what your child did well.", "says": {"NHS": ["nhs-behaviour-problems"], "HSE": ["hse-child-bites"], "AAP": ["aap-disciplining-your-child", "aap-temper-tantrums"], "RCN": ["rcn-praise"], "NL": ["nji-peuter-driftbuien"]}, "range": {"HSE": "no age given", "NL": "1½ to 4 years"}},
  {"id": "P5a", "section": "prevent", "text": "Have a few clear, simple rules.", "says": {"HSE": ["hse-behaviour-problems", "hse-development-2-5y"], "AAP": ["aap-disciplining-your-child", "aap-aggressive-behavior"], "NL": ["nji-peuter-driftbuien", "nji-peuter-regels-grenzen"], "AEP": ["aep-rabietas-nino-pequeno"], "HPB": ["hpb-coping-2-year-old"]}, "range": {"HSE": "no age given", "NL": "1½ to 4 years", "AEP": "especially 2 to 3 years", "HPB": "2-year-olds"}},
  {"id": "P5c", "section": "prevent", "text": "Respond in the same way each time, so your child knows what to expect.", "says": {"NHS": ["nhs-behaviour-problems"], "HSE": ["hse-development-2-5y"], "AAP": ["aap-disciplining-your-child"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-biting"], "NL": ["nji-peuter-driftbuien", "nji-dreumes-emotionele-ontwikkeling"], "SPF": ["spf-poser-des-limites"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-coping-2-year-old"], "UNICEF": ["unicef-discipline"]}, "range": {"HSE": "2 to 5 years", "CPS": "no age given", "SPF": "no ages given; filed under 9 months to 2 years", "HNZ": "2 to 3 years", "HPB": "2-year-olds", "UNICEF": "no age given"}},
  {"id": "P5b", "section": "prevent", "text": "Agree the rules with the other adults who look after your child.", "says": {"NHS": ["nhs-behaviour-problems"], "HSE": ["hse-behaviour-problems"], "RCN": ["rcn-smacking"], "SPF": ["spf-poser-des-limites"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-coping-2-year-old"]}, "range": {"HSE": "no age given", "RCN": "18 months to 12 years", "SPF": "no ages given; filed under 9 months to 2 years", "HNZ": "2 to 3 years", "HPB": "2-year-olds"}},
  {"id": "P13", "section": "prevent", "text": "Choose your battles: before saying no, ask yourself whether it really matters.", "says": {"AAP": ["aap-temper-tantrums"], "RCN": ["rcn-good-behaviour-tips"], "NZFH": ["nzfh-autonomiephase"], "1177": ["se-1177-utbrott", "se-1177-utveckling-2-3-ar"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"1177": "2 to 3 years", "BR": "2 to 3 years"}},
  {"id": "P3", "section": "prevent", "text": "Offer your child simple choices, such as which of two tops to wear.", "says": {"HSE": ["hse-development-2-5y"], "AAP": ["aap-temper-tantrums"], "NL": ["nji-peuter-driftbuien", "nji-peuter-peuterpuberteit", "nji-dreumes-emotionele-ontwikkeling"], "NZFH": ["nzfh-autonomiephase"], "1177": ["se-1177-utveckling-1-2-ar", "se-1177-utveckling-2-3-ar"], "HPB": ["hpb-coping-2-year-old"]}, "range": {"HSE": "2 to 5 years", "HPB": "2-year-olds"}, "detail": {"NZFH": "Keep the number of options small: too many can overwhelm a child.", "1177": "At 1 to 2 years a choice between two things is enough; more can be too hard."}},
  {"id": "P8", "section": "prevent", "text": "Tell your child in advance what is going to happen, for example a few minutes before you leave the park.", "says": {"HSE": ["hse-behaviour-problems", "hse-development-2-5y"], "AAP": ["aap-disciplining-your-child"], "RCN": ["rcn-good-behaviour-tips"], "NL": ["nji-peuter-driftbuien", "nji-peuter-peuterpuberteit", "nji-dreumes-emotionele-ontwikkeling", "nji-peuter-zelfsturing"], "AEP": ["aep-rabietas-comprender"], "NZFH": ["nzfh-autonomiephase"], "1177": ["se-1177-utbrott", "se-1177-utveckling-2-3-ar"]}, "range": {"HSE": "no age given", "AAP": "no age given", "AEP": "especially 2 to 4 years", "1177": "2 to 3 years"}},
  {"id": "P2", "section": "prevent", "text": "Keep a daily routine, so your child knows what to expect.", "says": {"HSE": ["hse-behaviour-problems", "hse-development-1-2y", "hse-development-2-5y"], "NL": ["nji-peuter-driftbuien", "nji-peuter-peuterpuberteit", "nji-peuter-regels-grenzen", "nji-peuter-zelfsturing"], "SPF": ["spf-poser-des-limites"], "1177": ["se-1177-utbrott", "se-1177-arg-pa-barn", "se-1177-utveckling-1-2-ar"]}, "range": {"NL": "1½ to 4 years", "SPF": "no ages given; filed under 9 months to 2 years"}},
  {"id": "P1", "section": "prevent", "text": "Plan ahead for times you know are hard: for example, go out after a nap or a meal and take a snack.", "says": {"NHS": ["nhs-temper-tantrums"], "HSE": ["hse-temper-tantrums", "hse-behaviour-problems"], "AAP": ["aap-temper-tantrums", "aap-disciplining-your-child"], "RCN": ["rcn-tantrums", "rcn-redirecting", "rcn-good-behaviour-tips", "rcn-smacking", "rcn-self-regulation"], "AEP": ["aep-rabietas-comprender"], "HNZ": ["healthnz-he7012"]}, "range": {"AEP": "especially 2 to 4 years", "HNZ": "2 to 3 years"}, "detail": {"NHS": "Keep shopping trips as short as possible and let your child help."}},
  {"id": "P6", "section": "prevent", "text": "When you see trouble starting, distract your child with something else.", "says": {"NHS": ["nhs-temper-tantrums"], "HSE": ["hse-temper-tantrums"], "AAP": ["aap-temper-tantrums", "aap-disciplining-your-child", "aap-aggressive-behavior"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-redirecting"], "SPF": ["spf-poser-des-limites"], "1177": ["se-1177-utveckling-1-2-ar", "se-1177-utveckling-2-3-ar"], "HNZ": ["healthnz-he7012"], "UNICEF": ["unicef-discipline"]}, "range": {"RCN": "2 to 6 years", "SPF": "no ages given; filed under 9 months to 2 years", "HNZ": "2 to 3 years", "UNICEF": "no age given"}},
  {"id": "P6t", "section": "prevent", "text": "Once a tantrum has started, you can still try to distract your child (agreed for 2-year-olds).", "says": {"AEP": ["aep-rabietas-nino-pequeno"], "NZFH": ["nzfh-autonomiephase"], "1177": ["se-1177-utbrott"]}, "range": {"AEP": "especially 2 to 3 years", "1177": "mainly 2 to 12 years"}},
  {"id": "P9", "section": "prevent", "text": "Make your home safe to explore, so you don't have to keep saying no.", "says": {"RCN": ["rcn-good-behaviour-tips"], "NL": ["nji-peuter-driftbuien", "nji-peuter-peuterpuberteit", "nji-peuter-zelfsturing"], "HPB": ["hpb-coping-2-year-old"]}, "range": {"NL": "1½ to 4 years", "HPB": "2-year-olds"}},
  {"id": "P11a", "section": "prevent", "text": "Tell your child what to do, not only what to stop doing.", "says": {"HSE": ["hse-development-2-5y"], "AAP": ["aap-aggressive-behavior"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-good-behaviour-tips"], "NL": ["nji-peuter-regels-grenzen", "nji-dreumes-emotionele-ontwikkeling"], "1177": ["se-1177-utbrott"], "HNZ": ["healthnz-he7012"], "UNICEF": ["unicef-discipline"]}, "range": {"HSE": "2 to 5 years", "CPS": "no age given", "1177": "mainly 2 to 12 years", "HNZ": "2 to 3 years", "UNICEF": "no age given"}},
  {"id": "P11b", "section": "prevent", "text": "Explain briefly and simply why something isn't allowed.", "says": {"NHS": ["nhs-behaviour-problems"], "AAP": ["aap-disciplining-your-child"], "NL": ["nji-peuter-driftbuien"], "1177": ["se-1177-utveckling-1-2-ar", "se-1177-utbrott"]}, "range": {"AAP": "no age given", "NL": "1½ to 4 years"}},
  {"id": "P15", "section": "prevent", "text": "Use few words and short sentences.", "says": {"CPS": ["cps-positive-discipline"], "RCN": ["rcn-good-behaviour-tips"], "NL": ["nji-peuter-regels-grenzen"], "1177": ["se-1177-utbrott", "se-1177-utveckling-1-2-ar"]}, "range": {"CPS": "no age given", "NL": "2 to 4 years"}},
  {"id": "P7", "section": "prevent", "text": "Set an example: your child learns by copying how you behave.", "says": {"HSE": ["hse-behaviour-problems", "hse-development-2-5y"], "AAP": ["aap-disciplining-your-child", "aap-shape-behavior", "aap-aggressive-behavior", "aap-emotional-1y", "aap-social-2y"], "RCN": ["rcn-tantrums", "rcn-good-behaviour-tips"], "NL": ["nji-peuter-regels-grenzen", "nji-peuter-emotionele-ontwikkeling", "nji-peuter-sociale-ontwikkeling"], "AEP": ["aep-rabietas-nino-pequeno", "aep-rabietas-comprender", "aep-comportamiento"], "HNZ": ["healthnz-he7012"], "BR": ["br-caderneta-crianca-7ed"], "HPB": ["hpb-coping-2-year-old", "hpb-toddler-19-24m"]}, "range": {"HSE": "no age given", "NL": "2 to 4 years", "AEP": "no age given", "HPB": "19 to 24 months; 2-year-olds"}},
  {"id": "P10", "section": "prevent", "text": "Don't bribe your child with sweets or treats to behave.", "says": {"NHS": ["nhs-behaviour-problems", "nhs-temper-tantrums"], "HSE": ["hse-temper-tantrums"], "AAP": ["aap-aggressive-behavior"]}},
  {"id": "P12a", "section": "prevent", "text": "When toddlers play together, stay close and help them take turns.", "says": {"AAP": ["aap-social-1y"], "RCN": ["rcn-sharing"], "1177": ["se-1177-utveckling-1-2-ar"]}, "range": {"AAP": "1-year-olds", "1177": "1 to 2 years"}, "note": "Ireland's Health Service Executive, on its page for 2- to 5-year-olds, says to give your child support when they play in a group."},
  {"id": "P12b", "section": "prevent", "text": "Before other children come to play, put away the toys your child finds hardest to share (agreed for 1-year-olds).", "says": {"AAP": ["aap-social-1y"], "CPS": ["cps-busy-toddler"], "RCN": ["rcn-sharing"]}, "range": {"AAP": "1-year-olds", "CPS": "12 to 24 months"}},
  {"id": "P14", "section": "prevent", "text": "Minor misbehaviour that isn't dangerous can be ignored.", "says": {"AAP": ["aap-disciplining-your-child", "aap-shape-behavior"], "RCN": ["rcn-good-behaviour-tips"], "AEP": ["aep-comportamiento"], "HNZ": ["healthnz-he7012"]}, "range": {"AAP": "no age given", "AEP": "no age given", "HNZ": "2 to 3 years"}, "detail": {"AAP": "As long as your child gets plenty of attention for good behaviour."}},
  {"id": "T1", "section": "tantrum", "text": "Try to stay calm yourself.", "says": {"NHS": ["nhs-temper-tantrums", "nhs-toddler-emotions"], "HSE": ["hse-temper-tantrums"], "AAP": ["aap-temper-tantrums"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-tantrums", "rcn-smacking"], "NL": ["nji-peuter-driftbuien", "nji-dreumes-emotionele-ontwikkeling"], "AEP": ["aep-rabietas-nino-pequeno", "aep-rabietas-comprender"], "SPF": ["spf-poser-des-limites"], "1177": ["se-1177-utbrott"], "BR": ["br-caderneta-crianca-7ed"], "HPB": ["hpb-coping-2-year-old"], "UNICEF": ["unicef-discipline"]}, "range": {"CPS": "no age given", "AEP": "especially 2 to 3 years", "SPF": "no ages given; filed under 9 months to 2 years", "1177": "mainly 2 to 12 years", "BR": "from 1½ years", "HPB": "2-year-olds", "UNICEF": "no age given"}},
  {"id": "T3", "section": "tantrum", "text": "Make sure your child and other people are safe, moving your child if you need to.", "says": {"NHS": ["nhs-temper-tantrums"], "HSE": ["hse-temper-tantrums"], "AAP": ["aap-temper-tantrums"], "RCN": ["rcn-tantrums", "rcn-time-in"], "NL": ["nji-peuter-driftbuien"], "AEP": ["aep-rabietas-nino-pequeno", "aep-rabietas-comprender"], "1177": ["se-1177-utbrott", "se-1177-arg-pa-barn"]}, "safety": true, "range": {"NL": "1½ to 4 years", "AEP": "especially 2 to 3 years"}},
  {"id": "T2", "section": "tantrum", "text": "Don't give in: if you have said no, don't change it to yes to end the tantrum.", "says": {"NHS": ["nhs-temper-tantrums"], "HSE": ["hse-temper-tantrums"], "RCN": ["rcn-tantrums"], "NL": ["nji-peuter-driftbuien", "nji-dreumes-emotionele-ontwikkeling"], "AEP": ["aep-rabietas-nino-pequeno", "aep-rabietas-comprender"], "SPF": ["spf-poser-des-limites"], "NZFH": ["nzfh-autonomiephase"], "BR": ["br-caderneta-crianca-7ed"], "HPB": ["hpb-coping-2-year-old"]}, "range": {"AEP": "especially 2 to 3 years", "SPF": "no ages given; filed under 9 months to 2 years", "BR": "from 1½ years", "HPB": "2-year-olds"}},
  {"id": "T4", "section": "tantrum", "text": "Say what your child is feeling, for example 'I can see you're angry'.", "says": {"NHS": ["nhs-toddler-emotions", "nhs-temper-tantrums"], "HSE": ["hse-behaviour-problems"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-tantrums", "rcn-time-in", "rcn-smacking"], "NL": ["nji-peuter-driftbuien", "nji-peuter-peuterpuberteit"], "AEP": ["aep-rabietas-comprender", "aep-comportamiento"], "SPF": ["spf-poser-des-limites"], "1177": ["se-1177-arg-pa-barn", "se-1177-utveckling-2-3-ar"]}, "range": {"HSE": "no age given", "CPS": "no age given", "NL": "1½ to 4 years", "AEP": "no age given", "SPF": "no ages given; filed under 9 months to 2 years"}},
  {"id": "T5", "section": "tantrum", "text": "Bodies differ on whether to stay close to a child of 18 months or older during a tantrum, or not to react and wait a short way off until it passes.", "says": {"AAP": ["aap-temper-tantrums"], "RCN": ["rcn-tantrums", "rcn-time-in", "rcn-redirecting"], "SPF": ["spf-poser-des-limites"], "1177": ["se-1177-utbrott"], "HNZ": ["healthnz-he7012"], "BR": ["br-caderneta-crianca-7ed"], "HPB": ["hpb-coping-2-year-old"]}, "differ": [{"text": "Stay close until your child calms down, and don't leave them alone.", "bodies": ["RCN", "SPF", "1177"]}, {"text": "Don't react to the tantrum: wait calmly, close by or a short way off, until it passes.", "bodies": ["AAP", "HNZ", "BR", "HPB"]}], "range": {"SPF": "no ages given; filed under 9 months to 2 years", "HNZ": "2 to 3 years", "BR": "from 1½ years", "HPB": "2-year-olds"}, "detail": {"AAP": "Stand back and wait for the tantrum to dissolve on its own, then come back with comfort. Never ignore hitting, kicking, biting or throwing, or a child who is in danger.", "RCN": "Stay quietly with your child until they calm down. Touch or hold them if they want you to, or give them more space if they need it.", "1177": "Never leave a child younger than about six alone in a room when they are upset. Some children need to be left in peace for a short while; some want closeness, such as a hug.", "HNZ": "Ignore the tantrum and walk away a short distance until things have calmed down.", "BR": "Stay watchful. In no way react to the tantrum by talking, shouting or hitting: wait calmly, don't give in, and wait for your child to calm down.", "HPB": "Keep your cool and do not react. Give your child time to calm down, without rewarding them with too much attention."}, "note": "The NHS, Ireland's Health Service Executive, the Netherlands Youth Institute and the Spanish Paediatric Association describe both approaches; some say it depends on the child. The NHS and the Health Service Executive suggest that at home you try going into another room for a while, once your child cannot hurt themselves."},
  {"id": "T7a", "section": "tantrum", "text": "Don't try to reason or argue with your child in the middle of a tantrum.", "says": {"NHS": ["nhs-toddler-emotions"], "RCN": ["rcn-tantrums"], "AEP": ["aep-rabietas-nino-pequeno", "aep-rabietas-comprender"], "1177": ["se-1177-utbrott"]}, "range": {"AEP": "especially 2 to 3 years", "1177": "mainly 2 to 12 years"}, "detail": {"NHS": "When toddlers are upset, they find it hard to take in new information. Its steps put reasoning after soothing: when your toddler is calm, they will be ready to learn."}},
  {"id": "T7b", "section": "tantrum", "text": "Once your child is calm, talk with them about what happened and how they felt.", "says": {"HSE": ["hse-behaviour-problems"], "RCN": ["rcn-tantrums", "rcn-time-in"], "NZFH": ["nzfh-autonomiephase"], "1177": ["se-1177-utbrott"]}, "range": {"HSE": "no age given", "1177": "mainly 2 to 12 years"}},
  {"id": "T8", "section": "tantrum", "text": "Don't punish your child for having a tantrum.", "says": {"HSE": ["hse-temper-tantrums"], "NZFH": ["nzfh-autonomiephase"]}},
  {"id": "T9", "section": "tantrum", "text": "When the tantrum is over, comfort your child, for example with a cuddle.", "says": {"NHS": ["nhs-toddler-emotions"], "RCN": ["rcn-tantrums"], "NL": ["nji-peuter-driftbuien"], "AEP": ["aep-rabietas-comprender"], "NZFH": ["nzfh-autonomiephase"]}, "range": {"NL": "1½ to 4 years", "AEP": "especially 2 to 4 years"}},
  {"id": "B1", "section": "hurting", "text": "If your child bites or hits, step in straight away and say calmly and clearly that it hurts and isn't allowed.", "says": {"NHS": ["nhs-temper-tantrums"], "HSE": ["hse-temper-tantrums", "hse-child-bites"], "AAP": ["aap-temper-tantrums", "aap-aggressive-behavior", "aap-social-1y"], "RCN": ["rcn-biting", "rcn-redirecting"], "NL": ["nji-peuter-driftbuien"], "AEP": ["aep-comportamiento"]}, "range": {"NL": "1½ to 4 years", "AEP": "no age given"}},
  {"id": "B2", "section": "hurting", "text": "Never bite, hit or kick your child back.", "says": {"NHS": ["nhs-temper-tantrums"], "HSE": ["hse-temper-tantrums"]}, "safety": true},
  {"id": "B4", "section": "hurting", "text": "Stay close when your child plays with other children, and be ready to step in.", "says": {"HSE": ["hse-child-bites"], "AAP": ["aap-aggressive-behavior", "aap-social-1y"]}, "range": {"HSE": "no age given"}},
  {"id": "B5", "section": "hurting", "text": "Help your child learn words for their feelings and other ways to show anger, such as asking you for help.", "says": {"NHS": ["nhs-temper-tantrums"], "HSE": ["hse-child-bites", "hse-temper-tantrums"], "AAP": ["aap-aggressive-behavior", "aap-disciplining-your-child"], "RCN": ["rcn-biting"], "1177": ["se-1177-utveckling-1-2-ar"]}, "range": {"1177": "1 to 2 years"}},
  {"id": "D1", "section": "limits", "text": "Never smack or hit your child.", "says": {"NHS": ["nhs-behaviour-problems"], "AAP": ["aap-spanking", "aap-disciplining-your-child"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-discipline", "rcn-smacking"], "SPF": ["spf-poser-des-limites"], "1177": ["se-1177-utbrott", "se-1177-arg-pa-barn"], "HNZ": ["healthnz-he7012"], "BR": ["br-caderneta-crianca-7ed"], "UNICEF": ["unicef-discipline"]}, "safety": true, "range": {"CPS": "no age given", "SPF": "no ages given; filed under 9 months to 2 years", "UNICEF": "no age given"}, "detail": {"HNZ": "Never shake, hit or smack your child."}},
  {"id": "D4s", "section": "limits", "text": "Don't shout at your child: it doesn't help and can make things worse.", "says": {"NHS": ["nhs-temper-tantrums"], "HSE": ["hse-temper-tantrums"], "AAP": ["aap-disciplining-your-child"], "AEP": ["aep-rabietas-comprender"], "1177": ["se-1177-utbrott", "se-1177-arg-pa-barn"], "BR": ["br-caderneta-crianca-7ed"], "UNICEF": ["unicef-discipline"]}, "range": {"AAP": "no age given", "AEP": "especially 2 to 4 years", "UNICEF": "no age given"}},
  {"id": "D4t", "section": "limits", "text": "Don't threaten, shame or insult your child.", "says": {"AAP": ["aap-spanking"], "CPS": ["cps-positive-discipline"], "AEP": ["aep-rabietas-nino-pequeno"], "SPF": ["spf-poser-des-limites"], "1177": ["se-1177-arg-pa-barn"]}, "range": {"AAP": "no age given", "CPS": "no age given", "AEP": "especially 2 to 3 years", "SPF": "no ages given; filed under 9 months to 2 years"}},
  {"id": "D2", "section": "limits", "text": "Bodies differ on time-out (a few minutes alone in a quiet, safe place) for 2-year-olds.", "says": {"HSE": ["hse-behaviour-problems"], "AAP": ["aap-disciplining-your-child", "aap-time-outs", "aap-aggressive-behavior"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-redirecting", "rcn-smacking"], "AEP": ["aep-rabietas-nino-pequeno"], "1177": ["se-1177-utbrott"], "HNZ": ["healthnz-he7012"]}, "differ": [{"text": "Don't use time-out with toddlers.", "bodies": ["HSE", "CPS", "RCN", "1177"]}, {"text": "A short time-out can be used if needed.", "bodies": ["AAP", "AEP", "HNZ"]}], "range": {"HSE": "no age given", "RCN": "under 3 years (page: 18 months to 12 years)", "AEP": "especially 2 to 3 years", "1177": "mainly 2 to 12 years", "HNZ": "2 to 3 years"}, "detail": {"HSE": "Time out and the naughty step are strategies to avoid: they may only make your child feel isolated and rejected.", "AAP": "Try short time-outs if needed, as a last resort: 1 minute for each year of age (its examples start at age 2). Time-outs can be used too much.", "CPS": "Time-outs should not be used with children under the age of 3.", "RCN": "Consequences aren't recommended for children under 3 years. Its pages give time-out as an example of a consequence, and suggest time-in (staying close and comforting) for toddlers.", "AEP": "When a tantrum is intense, a short time alone in a room with no distractions, for about 5 to 10 minutes, can be useful. It is not a punishment but a way to help everyone calm down.", "1177": "Never use time-out without guidance and support from, for example, a child psychiatry clinic. It is never OK to shut a child in as a punishment.", "HNZ": "For 2- to 3-year-olds: 2 to 3 minutes in a safe place away from contact with other people until things calm down."}, "note": "For children under 2, Ireland's Health Service Executive, the Canadian Paediatric Society and Australia's Raising Children Network advise against time-out, and only the American Academy of Pediatrics suggests short time-outs for toddlers."},
  {"id": "D7", "section": "limits", "text": "Try 'time-in': stay with your child and comfort them while they calm down.", "says": {"CPS": ["cps-positive-discipline"], "RCN": ["rcn-discipline", "rcn-time-in"]}, "range": {"CPS": "no age given"}},
  {"id": "B6", "section": "limits", "text": "Make it clear that it is the behaviour you don't accept, not your child.", "says": {"SPF": ["spf-poser-des-limites"], "1177": ["se-1177-utveckling-1-2-ar"], "UNICEF": ["unicef-discipline"]}, "range": {"SPF": "no ages given; filed under 9 months to 2 years", "1177": "1 to 2 years", "UNICEF": "no age given"}, "note": "The Netherlands Youth Institute says the same on a page for 2- to 4-year-olds."},
  {"id": "D5", "section": "limits", "text": "If you lose your temper, say sorry to your child.", "says": {"HSE": ["hse-behaviour-problems", "hse-development-2-5y"], "AAP": ["aap-disciplining-your-child"], "RCN": ["rcn-smacking"], "1177": ["se-1177-utbrott", "se-1177-arg-pa-barn"]}, "range": {"HSE": "no age given", "AAP": "no age given", "RCN": "18 months to 12 years"}},
  {"id": "F4", "section": "limits", "text": "Keep your expectations realistic: toddlers are only beginning to learn self-control and rules.", "says": {"AAP": ["aap-social-2y"], "RCN": ["rcn-self-regulation"], "NL": ["nji-peuter-driftbuien", "nji-peuter-peuterpuberteit"], "SPF": ["spf-poser-des-limites"], "1177": ["se-1177-utbrott"], "BR": ["br-caderneta-crianca-7ed"], "HPB": ["hpb-coping-2-year-old"], "UNICEF": ["unicef-discipline"]}, "range": {"AAP": "2-year-olds", "NL": "1½ to 4 years", "SPF": "no ages given; filed under 9 months to 2 years", "1177": "mainly 2 to 12 years", "HPB": "2-year-olds", "UNICEF": "no age given"}},
  {"id": "F1", "section": "feelings", "text": "Put feelings into words for your child in everyday moments, such as 'you're cross' or 'you're happy'.", "says": {"NHS": ["nhs-toddler-emotions"], "HSE": ["hse-child-bites", "hse-development-2-5y", "hse-development-1-2y"], "AAP": ["aap-shape-behavior"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-tantrums"], "NL": ["nji-peuter-emotionele-ontwikkeling", "nji-dreumes-emotionele-ontwikkeling"], "AEP": ["aep-rabietas-comprender"], "1177": ["se-1177-utveckling-1-2-ar", "se-1177-utveckling-2-3-ar"], "HNZ": ["healthnz-he7012"]}, "range": {"AAP": "no age given", "CPS": "no age given", "AEP": "especially 2 to 4 years", "HNZ": "2 to 3 years"}},
  {"id": "F2", "section": "feelings", "text": "Let your child be angry or sad: these feelings are allowed.", "says": {"HSE": ["hse-development-2-5y"], "NL": ["nji-peuter-driftbuien"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"HSE": "2 to 5 years", "NL": "1½ to 4 years"}, "note": "Sweden's 1177 says the same on its page for 1- to 2-year-olds."},
  {"id": "F3", "section": "feelings", "text": "Talk about other people's feelings.", "says": {"AAP": ["aap-social-2y"], "RCN": ["rcn-good-behaviour-tips"], "NL": ["nji-peuter-emotionele-ontwikkeling", "nji-dreumes-emotionele-ontwikkeling", "nji-peuter-sociale-ontwikkeling"]}, "range": {"AAP": "2-year-olds"}},
  {"id": "S1", "section": "apart", "text": "Getting upset when you leave is common at this age and a normal part of development.", "says": {"NHS": ["nhs-separation-anxiety"], "HSE": ["hse-separation-anxiety"], "AAP": ["aap-emotional-1y", "aap-separation-anxiety"], "RCN": ["rcn-separation-anxiety"], "1177": ["se-1177-utveckling-1-2-ar"]}, "range": {"1177": "1 to 2 years"}},
  {"id": "S2", "section": "apart", "text": "Always say goodbye. Don't slip away without your child noticing.", "says": {"HSE": ["hse-separation-anxiety"], "AAP": ["aap-emotional-1y", "aap-emotional-2y"], "RCN": ["rcn-separation-anxiety"]}},
  {"id": "S3", "section": "apart", "text": "Practise with short separations and build up.", "says": {"NHS": ["nhs-separation-anxiety"], "HSE": ["hse-separation-anxiety"], "AAP": ["aap-emotional-1y", "aap-separation-anxiety"], "RCN": ["rcn-separation-anxiety"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"AAP": "no age given", "BR": "1 to 1½ years"}},
  {"id": "S4", "section": "apart", "text": "Let your child keep a comfort object, such as a favourite toy or blanket.", "says": {"NHS": ["nhs-separation-anxiety"], "HSE": ["hse-separation-anxiety"], "AAP": ["aap-separation-anxiety"], "RCN": ["rcn-separation-anxiety"]}, "range": {"AAP": "no age given"}},
  {"id": "S5", "section": "apart", "text": "Keep the goodbye short, calm and cheerful.", "says": {"NHS": ["nhs-separation-anxiety"], "HSE": ["hse-separation-anxiety"], "AAP": ["aap-separation-anxiety"], "RCN": ["rcn-separation-anxiety"]}, "range": {"AAP": "no age given"}},
  {"id": "S6", "section": "apart", "text": "Spend time with your child at a new place, such as nursery, before you leave them there.", "says": {"HSE": ["hse-separation-anxiety"], "AAP": ["aap-separation-anxiety"], "RCN": ["rcn-separation-anxiety"]}, "range": {"AAP": "no age given"}},
  {"id": "S7", "section": "apart", "text": "Tell your child when you will be back, in a way they understand.", "says": {"NHS": ["nhs-separation-anxiety"], "HSE": ["hse-separation-anxiety"], "AAP": ["aap-separation-anxiety"], "RCN": ["rcn-separation-anxiety"]}, "range": {"AAP": "no age given"}},
  {"id": "S8", "section": "apart", "text": "Say goodbye in the same way each time (agreed for 1-year-olds).", "says": {"AAP": ["aap-separation-anxiety"], "1177": ["se-1177-utveckling-1-2-ar"]}, "range": {"AAP": "no age given", "1177": "1 to 2 years"}},
  {"id": "S9", "section": "apart", "text": "Don't tell your child off or tease them for being upset when you leave (agreed for 2-year-olds).", "says": {"AAP": ["aap-emotional-2y"], "RCN": ["rcn-separation-anxiety"]}, "range": {"AAP": "2-year-olds"}},
  {"id": "Y1", "section": "yourself", "text": "If you feel you might lose control, put your child somewhere safe and step away for a few minutes to calm down.", "says": {"HSE": ["hse-behaviour-problems"], "AAP": ["aap-disciplining-your-child", "aap-time-outs", "aap-temper-tantrums"], "RCN": ["rcn-smacking"], "NL": ["nji-peuter-driftbuien", "nji-dreumes-emotionele-ontwikkeling"], "NZFH": ["nzfh-autonomiephase"], "1177": ["se-1177-utbrott", "se-1177-arg-pa-barn", "se-1177-utveckling-2-3-ar"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HSE": "no age given", "RCN": "18 months to 12 years"}},
  {"id": "Y2", "section": "yourself", "text": "Talk to other parents, friends or family, and ask for help when you need it.", "says": {"NHS": ["nhs-behaviour-problems"], "HSE": ["hse-behaviour-problems"], "RCN": ["rcn-smacking"], "NL": ["nji-peuter-peuterpuberteit"], "NZFH": ["nzfh-autonomiephase"], "1177": ["se-1177-utbrott", "se-1177-arg-pa-barn", "se-1177-utveckling-2-3-ar"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-coping-2-year-old"]}, "range": {"HSE": "no age given", "RCN": "18 months to 12 years", "NL": "2 to 4 years", "HNZ": "2 to 3 years", "HPB": "2-year-olds"}},
  {"id": "H1", "section": "help", "text": "Talk to your health visitor, child health nurse or doctor if you are worried about your child's behaviour or are finding it hard to cope.", "says": {"NHS": ["nhs-temper-tantrums", "nhs-behaviour-problems"], "HSE": ["hse-temper-tantrums"], "AAP": ["aap-temper-tantrums"], "CPS": ["cps-positive-discipline"], "RCN": ["rcn-discipline", "rcn-smacking", "rcn-self-regulation"], "NL": ["nji-peuter-peuterpuberteit"], "1177": ["se-1177-utbrott", "se-1177-utveckling-1-2-ar", "se-1177-utveckling-2-3-ar"]}, "range": {"CPS": "no age given", "NL": "2 to 4 years"}},
  {"id": "H2", "section": "help", "text": "Get advice if biting or hitting carries on or gets worse.", "says": {"HSE": ["hse-child-bites"], "AAP": ["aap-aggressive-behavior"], "RCN": ["rcn-biting"], "1177": ["se-1177-utbrott"]}, "range": {"HSE": "no age given", "1177": "mainly 2 to 12 years"}},
  {"id": "H3", "section": "help", "text": "Get advice if your child's distress at separation is severe, lasts for weeks or stops them doing everyday things.", "says": {"NHS": ["nhs-separation-anxiety"], "HSE": ["hse-separation-anxiety"], "AAP": ["aap-separation-anxiety"], "RCN": ["rcn-separation-anxiety"]}, "range": {"AAP": "no age given"}},
];

// "behaviour" is a proposed new theme ("Behaviour and tantrums"): it isn't in themes.ts yet, which the 6–12 months
// work owns until its band is merged. Until then the sections are typed loosely here and cast in TOPIC.
export const PROPOSED_THEME = { id: "behaviour", title: "Behaviour and tantrums", blurb: "Tantrums, biting and hitting, limits, and helping with big feelings" };
export const SECTIONS: { id: Section; theme: ThemeId | "behaviour"; title: string; intro?: string }[] = [
  { id: "expect", theme: "normal", title: "Behaviour and feelings", intro: "What bodies describe as usual between the first and third birthdays. Ages are given where a body's page is only about part of that time." },
  { id: "prevent", theme: "behaviour", title: "Day to day: heading off trouble", intro: "Ways bodies suggest to make difficult moments less likely." },
  { id: "tantrum", theme: "behaviour", title: "During and after a tantrum" },
  { id: "hurting", theme: "behaviour", title: "Biting, hitting and pushing" },
  { id: "limits", theme: "behaviour", title: "Limits and discipline", intro: "Bodies agree on what not to do. They differ on time-out." },
  { id: "feelings", theme: "behaviour", title: "Helping with feelings" },
  { id: "apart", theme: "bonding", title: "When your child doesn't want you to leave" },
  { id: "yourself", theme: "yourself", title: "When it gets too much" },
  { id: "help", theme: "help", title: "Behaviour" },
];

/** This topic, for the age page (themes.ts, and the 1–3 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "behaviour", title: "Behaviour and emotions", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: [],
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [12, 36];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N1": {"NHS": [[12, 36], [12, 48]], "HSE": [[12, 48]], "AAP": [[12, 36]], "RCN": [[12, 36]], "NL": [[18, 48], [24, 48]], "AEP": [[24, 36], [24, 48]], "NZFH": [[12, 48]], "1177": [[24, 156]], "HNZ": [[24, 36]], "BR": [[0, 72], [18, 72]]},
  "N2": {"NHS": [[12, 36], [12, 48]], "HSE": [[12, 48], null], "AAP": [[12, 36], [24, 36]], "RCN": [[12, 36], [24, 36]], "NL": [[18, 48], [24, 48]], "AEP": [[24, 48]], "NZFH": [[12, 48]], "1177": [[24, 36], [24, 156]], "BR": [[0, 72]], "HPB": [[24, 36]]},
  "N3": {"NHS": [[12, 48], [12, 60]], "HSE": [[12, 48], null], "AAP": [[12, 36]], "CPS": [null], "RCN": [[12, 36], [12, 216], [18, 144]], "AEP": [[24, 48]], "NZFH": [[12, 48]], "1177": [[24, 156]], "HNZ": [[24, 36]], "HPB": [[24, 36]]},
  "N4": {"NHS": [[12, 36], [12, 48]], "HSE": [[12, 48]], "AAP": [[12, 36]], "RCN": [[12, 36]], "NL": [[18, 48], [24, 48]], "NZFH": [[12, 48]], "1177": [[24, 156]]},
  "N12": {"RCN": [[12, 72]], "NL": [[12, 24], [24, 48]], "AEP": [[24, 48]], "SPF": [null], "NZFH": [[12, 48]], "1177": [[24, 156]]},
  "N6": {"HSE": [[12, 24], [12, 48], [24, 60]], "AAP": [[12, 24], [12, 36], [24, 36]], "NL": [[18, 48], [24, 48]], "AEP": [[24, 36]], "HNZ": [[24, 36]], "BR": [[0, 72]], "HPB": [[24, 36]]},
  "N5a": {"NHS": [[12, 60]], "HSE": [[12, 60], null], "AAP": [[12, 24], [12, 60], [24, 36]], "RCN": [[12, 36]], "NL": [[24, 48]]},
  "N5b": {"NHS": [[12, 60]], "HSE": [[12, 60]]},
  "N7": {"HSE": [[12, 24], [24, 60]], "AAP": [[12, 24], [24, 36]], "CPS": [[12, 24], null], "RCN": [[12, 36]], "NL": [[24, 36]], "1177": [[24, 36]], "HPB": [[24, 36]]},
  "N9": {"AAP": [[24, 36]], "NL": [[24, 48]], "1177": [[12, 24], [24, 36]]},
  "N8": {"NHS": [[12, 60]], "HSE": [null], "1177": [[0, 156]]},
  "N11": {"CPS": [null], "AEP": [[24, 36], null], "1177": [[24, 156]]},
  "P4": {"NHS": [[12, 60]], "HSE": [[12, 24], [24, 60], null], "AAP": [[12, 36], [12, 60], [24, 36], null], "CPS": [null], "RCN": [[12, 36], [12, 96], [12, 216]], "NL": [[18, 48], [24, 48]], "AEP": [null], "1177": [[12, 24], [24, 156]], "HNZ": [[12, 24], [24, 36]], "BR": [[18, 72], [24, 36]], "HPB": [[24, 36]], "UNICEF": [null]},
  "P4s": {"NHS": [[12, 60]], "HSE": [null], "AAP": [[12, 36], null], "RCN": [[12, 216]], "NL": [[18, 48]]},
  "P5a": {"HSE": [[24, 60], null], "AAP": [[12, 60], null], "NL": [[18, 48], [24, 48]], "AEP": [[24, 36]], "HPB": [[24, 36]]},
  "P5c": {"NHS": [[12, 60]], "HSE": [[24, 60]], "AAP": [[12, 36]], "CPS": [null], "RCN": [[12, 36]], "NL": [[12, 24], [18, 48]], "SPF": [null], "HNZ": [[24, 36]], "HPB": [[24, 36]], "UNICEF": [null]},
  "P5b": {"NHS": [[12, 60]], "HSE": [null], "RCN": [[18, 144]], "SPF": [null], "HNZ": [[24, 36]], "HPB": [[24, 36]]},
  "P13": {"AAP": [[12, 36]], "RCN": [[12, 96]], "NZFH": [[12, 48]], "1177": [[24, 36], [24, 156]], "BR": [[24, 36]]},
  "P3": {"HSE": [[24, 60]], "AAP": [[12, 36]], "NL": [[12, 24], [18, 48], [24, 48]], "NZFH": [[12, 48]], "1177": [[12, 24], [24, 36]], "HPB": [[24, 36]]},
  "P8": {"HSE": [[24, 60], null], "AAP": [null], "RCN": [[12, 96]], "NL": [[12, 24], [18, 48], [24, 48]], "AEP": [[24, 48]], "NZFH": [[12, 48]], "1177": [[24, 36], [24, 156]]},
  "P2": {"HSE": [[12, 24], [24, 60], null], "NL": [[18, 48], [24, 48]], "SPF": [null], "1177": [[0, 156], [12, 24], [24, 156]]},
  "P1": {"NHS": [[12, 48]], "HSE": [[12, 48], null], "AAP": [[12, 36]], "RCN": [[12, 36], [12, 96], [12, 216], [18, 144], [24, 72]], "AEP": [[24, 48]], "HNZ": [[24, 36]]},
  "P6": {"NHS": [[12, 48]], "HSE": [[12, 48]], "AAP": [[12, 36], [12, 60]], "CPS": [[12, 36]], "RCN": [[24, 72]], "SPF": [null], "1177": [[12, 24], [24, 36]], "HNZ": [[24, 36]], "UNICEF": [null]},
  "P6t": {"AEP": [[24, 36]], "NZFH": [[12, 48]], "1177": [[24, 156]]},
  "P9": {"RCN": [[12, 96]], "NL": [[18, 48], [24, 48]], "HPB": [[24, 36]]},
  "P11a": {"HSE": [[24, 60]], "AAP": [[12, 60]], "CPS": [null], "RCN": [[12, 96]], "NL": [[12, 24], [24, 48]], "1177": [[24, 156]], "HNZ": [[24, 36]], "UNICEF": [null]},
  "P11b": {"NHS": [[12, 60]], "AAP": [null], "NL": [[18, 48]], "1177": [[12, 24], [24, 156]]},
  "P15": {"CPS": [null], "RCN": [[12, 96]], "NL": [[24, 48]], "1177": [[12, 24], [24, 156]]},
  "P7": {"HSE": [[24, 60], null], "AAP": [[12, 24], [12, 60], [24, 36], null], "RCN": [[12, 36], [12, 96]], "NL": [[24, 48]], "AEP": [[24, 36], [24, 48], null], "HNZ": [[12, 24], [24, 36]], "BR": [[0, 72]], "HPB": [[19, 25], [24, 36]]},
  "P10": {"NHS": [[12, 48], [12, 60]], "HSE": [[12, 48]], "AAP": [[12, 60]]},
  "P12a": {"AAP": [[12, 24]], "RCN": [[12, 36]], "1177": [[12, 24]]},
  "P12b": {"AAP": [[12, 24]], "CPS": [[12, 24]], "RCN": [[12, 96]]},
  "P14": {"AAP": [null], "RCN": [[12, 96]], "AEP": [null], "HNZ": [[24, 36]]},
  "T1": {"NHS": [[12, 36], [12, 48]], "HSE": [[12, 48]], "AAP": [[12, 36]], "CPS": [null], "RCN": [[12, 72], [18, 144]], "NL": [[12, 24], [18, 48]], "AEP": [[24, 36], [24, 48]], "SPF": [null], "1177": [[24, 156]], "BR": [[18, 72]], "HPB": [[24, 36]], "UNICEF": [null]},
  "T3": {"NHS": [[12, 48]], "HSE": [[12, 48]], "AAP": [[12, 36]], "RCN": [[12, 72], [24, 36]], "NL": [[18, 48]], "AEP": [[24, 36], [24, 48]], "1177": [[0, 156], [24, 156]]},
  "T2": {"NHS": [[12, 48]], "HSE": [[12, 48]], "RCN": [[12, 72]], "NL": [[12, 24], [18, 48]], "AEP": [[24, 36], [24, 48]], "SPF": [null], "NZFH": [[12, 48]], "BR": [[18, 72]], "HPB": [[24, 36]]},
  "T4": {"NHS": [[12, 36], [12, 60]], "HSE": [null], "CPS": [null], "RCN": [[12, 72], [18, 144], [24, 36]], "NL": [[18, 48], [24, 48]], "AEP": [[24, 48], null], "SPF": [null], "1177": [[0, 156], [24, 36]]},
  "T5": {"AAP": [[12, 36]], "RCN": [[12, 36], [12, 72], [24, 36]], "SPF": [null], "1177": [[0, 72], [24, 156]], "HNZ": [[24, 36]], "BR": [[18, 72]], "HPB": [[24, 36]]},
  "T7a": {"NHS": [[12, 36]], "RCN": [[12, 72]], "AEP": [[24, 36], [24, 48]], "1177": [[24, 156]]},
  "T7b": {"HSE": [null], "RCN": [[12, 36], [24, 36]], "NZFH": [[12, 48]], "1177": [[24, 156]]},
  "T8": {"HSE": [[12, 48]], "NZFH": [[12, 48]]},
  "T9": {"NHS": [[12, 36]], "RCN": [[12, 72]], "NL": [[18, 48]], "AEP": [[24, 48]], "NZFH": [[12, 48]]},
  "B1": {"NHS": [[12, 60]], "HSE": [[12, 60], null], "AAP": [[12, 24], [12, 36], [12, 60]], "RCN": [[12, 36], [24, 72]], "NL": [[18, 48]], "AEP": [null]},
  "B2": {"NHS": [[12, 60]], "HSE": [[12, 60]]},
  "B4": {"HSE": [null], "AAP": [[12, 24], [12, 60]]},
  "B5": {"NHS": [[12, 60]], "HSE": [[12, 60], null], "AAP": [[12, 36], [12, 60]], "RCN": [[12, 36], [24, 36]], "1177": [[12, 24]]},
  "D1": {"NHS": [[12, 60]], "AAP": [[12, 36], null], "CPS": [null], "RCN": [[3, 96], [18, 144]], "SPF": [null], "1177": [[0, 156], [24, 156]], "HNZ": [[12, 24], [24, 36]], "BR": [[0, 72]], "UNICEF": [null]},
  "D4s": {"NHS": [[12, 48]], "HSE": [[12, 48]], "AAP": [null], "AEP": [[24, 48]], "1177": [[0, 156], [24, 156]], "BR": [[0, 72]], "UNICEF": [null]},
  "D4t": {"AAP": [null], "CPS": [null], "AEP": [[24, 36]], "SPF": [null], "1177": [[0, 156]]},
  "D2": {"HSE": [null], "AAP": [[12, 36], [12, 60], [24, 72]], "CPS": [[0, 36]], "RCN": [[18, 36], [18, 144], [24, 72]], "AEP": [[24, 36]], "1177": [[24, 156]], "HNZ": [[24, 36]]},
  "D7": {"CPS": [null], "RCN": [[12, 36], [24, 36]]},
  "B6": {"SPF": [null], "1177": [[12, 24]], "UNICEF": [null]},
  "D5": {"HSE": [[24, 60], null], "AAP": [null], "RCN": [[18, 144]], "1177": [[0, 156], [24, 156]]},
  "F4": {"AAP": [[24, 36]], "RCN": [[12, 36]], "NL": [[18, 48], [24, 48]], "SPF": [null], "1177": [[24, 156]], "BR": [[0, 72]], "HPB": [[24, 36]], "UNICEF": [null]},
  "F1": {"NHS": [[12, 36]], "HSE": [[12, 24], [24, 60], null], "AAP": [null], "CPS": [null], "RCN": [[12, 36]], "NL": [[12, 24], [24, 48]], "AEP": [[24, 48]], "1177": [[12, 24], [24, 36]], "HNZ": [[24, 36]]},
  "F2": {"HSE": [[24, 60]], "NL": [[18, 48]], "BR": [[0, 72]]},
  "F3": {"AAP": [[24, 36]], "RCN": [[12, 96]], "NL": [[12, 24], [24, 48]]},
  "S1": {"NHS": [[6, 36]], "HSE": [[7, 48]], "AAP": [[12, 24], [12, 36], null], "RCN": [[6, 60]], "1177": [[12, 24]]},
  "S2": {"HSE": [[7, 48]], "AAP": [[12, 24], [24, 36]], "RCN": [[6, 60]]},
  "S3": {"NHS": [[6, 36]], "HSE": [[7, 48]], "AAP": [[12, 24], null], "RCN": [[6, 60]], "BR": [[12, 18]]},
  "S4": {"NHS": [[6, 36]], "HSE": [[7, 48]], "AAP": [null], "RCN": [[6, 60]]},
  "S5": {"NHS": [[6, 36]], "HSE": [[7, 48]], "AAP": [null], "RCN": [[6, 60]]},
  "S6": {"HSE": [[7, 48]], "AAP": [null], "RCN": [[6, 60]]},
  "S7": {"NHS": [[6, 36]], "HSE": [[7, 48]], "AAP": [null], "RCN": [[6, 60]]},
  "S8": {"AAP": [null], "1177": [[12, 24]]},
  "S9": {"AAP": [[24, 36]], "RCN": [[6, 60]]},
  "Y1": {"HSE": [null], "AAP": [[12, 36], null], "RCN": [[18, 144]], "NL": [[12, 24], [18, 48]], "NZFH": [[12, 48]], "1177": [[0, 156], [24, 36], [24, 156]], "HNZ": [[12, 24], [24, 36]]},
  "Y2": {"NHS": [[12, 60]], "HSE": [null], "RCN": [[18, 144]], "NL": [[24, 48]], "NZFH": [[12, 48]], "1177": [[0, 156], [24, 36], [24, 156]], "HNZ": [[24, 36]], "HPB": [[24, 36]]},
  "H1": {"NHS": [[12, 48], [12, 60]], "HSE": [[12, 48]], "AAP": [[12, 36]], "CPS": [null], "RCN": [[3, 96], [12, 216], [18, 144]], "NL": [[24, 48]], "1177": [[0, 60], [12, 24], [24, 36], [24, 156]]},
  "H2": {"HSE": [null], "AAP": [[12, 60]], "RCN": [[12, 36]], "1177": [[24, 156]]},
  "H3": {"NHS": [[6, 36]], "HSE": [[7, 48]], "AAP": [null], "RCN": [[6, 60]]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [
  {"point": "N3", "body": "NL", "why": "its page is for another age (2 to 4 years; young toddlers (\"dreumes\"; the page gives no ages))"},
  {"point": "N6", "body": "SST", "why": "its page is for another age (1½ to 2 years)"},
  {"point": "N6", "body": "1177", "why": "its page is for another age (around 1½ years; 1 to 2 years)"},
  {"point": "N7", "body": "BR", "why": "its page is for another age (1½ to 2 years)"},
  {"point": "P13", "body": "NL", "why": "its page is for another age (2 to 4 years; young toddlers (\"dreumes\"; the page gives no ages))"},
  {"point": "P13", "body": "SST", "why": "its page is for another age (1 to 2 years)"},
  {"point": "P3", "body": "HNZ", "why": "its page is for another age (1 to 2 years)"},
  {"point": "P6", "body": "NL", "why": "its page is for another age (young toddlers (\"dreumes\"; the page gives no ages))"},
  {"point": "P6", "body": "SST", "why": "its page is for another age (1 to 2 years)"},
  {"point": "P9", "body": "CPS", "why": "its page is for another age (12 to 24 months)"},
  {"point": "P12a", "body": "HSE", "why": "its page is for another age (2 to 5 years)"},
  {"point": "B5", "body": "HPB", "why": "its page is for another age (2-year-olds)"},
  {"point": "B6", "body": "NL", "why": "its page is for another age (2 to 4 years)"},
  {"point": "F4", "body": "HNZ", "why": "its page is for another age (1 to 2 years)"},
  {"point": "F2", "body": "1177", "why": "its page is for another age (1 to 2 years)"},
  {"point": "S1", "body": "HPB", "why": "its page is for another age (2-year-olds)"},
];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {
  "N3": {"NL": {"spans": [[12, 24]]}},
  "N6": {"SST": {"spans": [[18, 24]]}, "1177": {"spans": [[12, 24]]}},
  "N7": {"BR": {"spans": [[18, 24]]}},
  "P13": {"NL": {"spans": [[12, 24]]}, "SST": {"spans": [[12, 24]]}},
  "P3": {"HNZ": {"spans": [[12, 24]]}},
  "P6": {"NL": {"spans": [[12, 24]]}, "SST": {"spans": [[12, 24]]}},
  "P9": {"CPS": {"spans": [[12, 24]]}},
  "P12a": {"HSE": {"spans": [[24, 60]]}},
  "B5": {"HPB": {"spans": [[24, 36]]}},
  "B6": {"NL": {"spans": [[24, 48]]}},
  "F4": {"HNZ": {"spans": [[12, 24]]}},
  "F2": {"1177": {"spans": [[12, 24]]}},
  "S1": {"HPB": {"spans": [[24, 36]]}},
};
// Points whose agreement holds for only part of 1 to 3 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"N9": {"from": 24, "to": 36, "words": "2-year-olds"}, "P6t": {"from": 24, "to": 36, "words": "agreed for 2-year-olds"}, "P12b": {"from": 12, "to": 24, "words": "agreed for 1-year-olds"}, "T5": {"from": 18, "to": 36, "words": "18 months or older"}, "D2": {"from": 24, "to": 36, "words": "2-year-olds"}, "S8": {"from": 12, "to": 24, "words": "agreed for 1-year-olds"}, "S9": {"from": 24, "to": 36, "words": "agreed for 2-year-olds"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "nhs-toddler-emotions", body: "NHS", flag: "no date shown" },
  { ref: "aap-social-1y", body: "AAP", flag: "last updated 2 Nov. 2009: older than 10 years" },
  { ref: "nji-peuter-driftbuien", body: "NL", flag: "no date shown" },
  { ref: "nji-peuter-peuterpuberteit", body: "NL", flag: "no date shown" },
  { ref: "nji-peuter-regels-grenzen", body: "NL", flag: "no date shown" },
  { ref: "nji-peuter-emotionele-ontwikkeling", body: "NL", flag: "no date shown" },
  { ref: "nji-dreumes-emotionele-ontwikkeling", body: "NL", flag: "no date shown" },
  { ref: "nji-peuter-sociale-ontwikkeling", body: "NL", flag: "no date shown" },
  { ref: "nji-peuter-zelfsturing", body: "NL", flag: "no date shown" },
  { ref: "aep-rabietas-nino-pequeno", body: "AEP", flag: "no date shown" },
  { ref: "aep-rabietas-comprender", body: "AEP", flag: "no date shown" },
  { ref: "aep-comportamiento", body: "AEP", flag: "no date shown" },
  { ref: "nzfh-autonomiephase", body: "NZFH", flag: "no date shown" },
  { ref: "unicef-discipline", body: "UNICEF", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed 5 and
// 6 Dec 2026; ledgers: project files parenting/1-3y/owner-copies-1-3y.tsv and, for the NHS and Raising Children
// Network separation anxiety pages, parenting/6-12m/owner-copies-6-12m.tsv). Ids shared with the 6–12 months work:
// nhs-separation-anxiety, rcn-separation-anxiety, hse-separation-anxiety, aap-separation-anxiety. They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [
  { id: "nhs-temper-tantrums", file: "nhs_temper-tantrums.html" },
  { id: "nhs-behaviour-problems", file: "nhs_dealing-with-child-behaviour-problems.html" },
  { id: "nhs-toddler-emotions", file: "nhs_help-your-toddler-with-their-emotions.html" },
  { id: "hse-temper-tantrums", file: "hse_temper-tantrums.html" },
  { id: "hse-child-bites", file: "hse_if-your-child-bites.html" },
  { id: "hse-behaviour-problems", file: "hse_child-behaviour-problems.html" },
  { id: "hse-development-1-2y", file: "hse_support-development-1-2-years.html" },
  { id: "hse-development-2-5y", file: "hse_support-development-2-5-years.html" },
  { id: "hse-separation-anxiety", file: "hse_separation-anxiety.html" },
  { id: "aap-temper-tantrums", file: "aap_temper-tantrums.html" },
  { id: "aap-disciplining-your-child", file: "aap_disciplining-your-child.html" },
  { id: "aap-time-outs", file: "aap_time-outs-101.html" },
  { id: "aap-shape-behavior", file: "aap_shape-manage-young-child-behavior.html" },
  { id: "aap-spanking", file: "aap_where-we-stand-spanking.html" },
  { id: "aap-aggressive-behavior", file: "aap_aggressive-behavior.html" },
  { id: "aap-emotional-1y", file: "aap_emotional-development-1-year-olds.html" },
  { id: "aap-emotional-2y", file: "aap_emotional-development-2-year-olds.html" },
  { id: "aap-social-1y", file: "aap_social-development-1-year-olds.html" },
  { id: "aap-social-2y", file: "aap_social-development-2-year-olds.html" },
  { id: "aap-separation-anxiety", file: "aap_separation-anxiety.html" },
  { id: "cps-positive-discipline", file: "cps_positive-discipline-young-children.html" },
  { id: "cps-busy-toddler", file: "cps_your-busy-toddler.html" },
  { id: "rcn-tantrums", file: "rcn_tantrums.html" },
  { id: "rcn-biting", file: "rcn_biting-pinching-hair-pulling.html" },
  { id: "rcn-discipline", file: "rcn_discipline-babies-children.html" },
  { id: "rcn-time-in", file: "rcn_time-in.html" },
  { id: "rcn-redirecting", file: "rcn_distraction.html" },
  { id: "rcn-good-behaviour-tips", file: "rcn_good-behaviour-tips.html" },
  { id: "rcn-smacking", file: "rcn_smacking.html" },
  { id: "rcn-praise", file: "rcn_praise.html" },
  { id: "rcn-self-regulation", file: "rcn_self-regulation.html" },
  { id: "rcn-sharing", file: "rcn_sharing.html" },
  { id: "se-1177-utbrott", file: "1177_nar-barn-far-utbrott.html" },
  { id: "se-1177-arg-pa-barn", file: "1177_att-bli-arg-pa-ett-barn.html" },
  { id: "se-1177-utveckling-1-2-ar", file: "1177_barnets-utveckling-1-2-ar.html" },
  { id: "se-1177-utveckling-2-3-ar", file: "1177_barnets-utveckling-2-3-ar.html" },
  { id: "nji-peuter-driftbuien", file: "nji_peuter-driftbuien.html" },
  { id: "nji-peuter-peuterpuberteit", file: "nji_peuter-peuterpuberteit.html" },
  { id: "nji-peuter-regels-grenzen", file: "nji_peuter-regels-grenzen.html" },
  { id: "nji-peuter-emotionele-ontwikkeling", file: "nji_peuter-emotionele-ontwikkeling.html" },
  { id: "nji-dreumes-emotionele-ontwikkeling", file: "nji_dreumes-emotionele-ontwikkeling.html" },
  { id: "nji-peuter-sociale-ontwikkeling", file: "nji_peuter-sociale-ontwikkeling.html" },
  { id: "nji-peuter-zelfsturing", file: "nji_peuter-zelfsturing.html" },
  { id: "aep-rabietas-nino-pequeno", file: "aep_rabietas-nino-pequeno.html" },
  { id: "aep-rabietas-comprender", file: "aep_rabietas-comprender-acompanar.html" },
  { id: "aep-comportamiento", file: "aep_comportamiento-ninos-padres.html" },
  { id: "nzfh-autonomiephase", file: "nzfh_autonomiephase-wutausbrueche.html" },
  { id: "spf-poser-des-limites", file: "spf_poser-des-limites.html" },
  { id: "unicef-discipline", file: "unicef_how-discipline-your-child.html" },
  { id: "hpb-coping-2-year-old", file: "hpb_coping-with-2-year-old.html" },
  { id: "hpb-toddler-19-24m", file: "hpb_toddler-19-24-months.html" },
  { id: "nhs-separation-anxiety", file: "nhs_separation-anxiety.html" },
  { id: "rcn-separation-anxiety", file: "rcn_separation-anxiety.html" },
];
