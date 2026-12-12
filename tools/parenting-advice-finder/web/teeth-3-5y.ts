// Teeth, 3–5 years (third to fifth birthday): what public health and professional bodies advise parents about
// brushing, toothpaste, food and drinks, thumb-sucking and dummies, the dentist, and signs of tooth problems.
// 12–13 Dec 2026: FIRST PASS by Claude (Opus 5.5, high effort), round 3 of the 3–5 years band (owner's "Teeth:
// Include", 12 Dec 2026). On the 3–5 years page (round 3). Every tick was matched by program to the owner's copy; the exact words
// are in the project file parenting/3-5y/teeth-3-5y-first-pass-quotes.md. This file is generated: change
// parenting/3-5y/scripts/build_teeth.py and teeth_ev.py (project files), not this file.
// Bodies: the NHS, Ireland's HSE (web page and its book "My Child: 2 to 5 Years"), the American Academy of
// Pediatrics, the Canadian Paediatric Society, Raising Children Network, Sweden's 1177 (national text only, not the
// regional boxes on the copy), Health New Zealand's book, Singapore's HPB, and KidsHealth NZ (its own sentences only).
// Calls: T3 (regular-strength toothpaste) has Raising Children Network's low-fluoride advice in its note; T2's note
// gives Health New Zealand's half a pea. S1, H3, H6 and H7 are safety-related.
// INDEPENDENT CHECK by a separate session (Opus 5.5, 12-13 Dec 2026; project file
// parenting/3-5y/teeth-3-5y-independent-check.md), applied: A1-A3, B1-B6, C2-C5, D2-D5. Not applied: D1, D6.
// Age rule and safeguard: as in sleep-3-5y.ts. Labels are worked out by labelFor() from the agreement rules in
// ../DECISIONS.md. Writing rules: one claim per point; never a claim no body makes; keep the limits bodies attach on
// the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "1177" | "HNZ"
  | "HPB" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-childrens-teeth"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-childs-teeth", "hse-my-child-2-5"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-toothbrushing-tips", "aap-oral-health-policy", "aap-brush-book-bed"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-healthy-teeth"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-dental-care-preschoolers", "rcn-tooth-decay"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-borsta-tander"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-oral-care-preschooler"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-teeth-1-5"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["1177"];

export type Section = "normal" | "brushing" | "toothpaste" | "food" | "thumb" | "dentist" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/3-5y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N1", "section": "normal", "text": "Most children have all 20 baby teeth by about age 3.", "says": {"CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-preschoolers"], "HPB": ["hpb-oral-care-preschooler"], "KH": ["kidshealth-teeth-1-5"]}, "range": {"CPS": "no age given", "HPB": "no age given"}},
  {"id": "N2", "section": "normal", "text": "Baby teeth usually start to fall out at about 5 or 6, as the adult teeth come through.", "says": {"HSE": ["hse-my-child-2-5"], "CPS": ["cps-healthy-teeth"], "HPB": ["hpb-oral-care-preschooler"]}, "range": {"CPS": "no age given", "HPB": "no age given"}, "detail": {"HSE": "Look out for the first adult back teeth (molars) from age 5, and make sure they get brushed."}},
  {"id": "N4", "section": "normal", "text": "Baby teeth matter: your child needs them to eat and to speak.", "says": {"CPS": ["cps-healthy-teeth"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-teeth-1-5"]}, "range": {"CPS": "no age given", "HNZ": "no age given"}, "detail": {"CPS": "They also shape the face and guide the adult teeth into place.", "HNZ": "They also keep the space for the adult teeth."}},
  {"id": "N5", "section": "normal", "text": "Tooth decay is one of the most common long-term illnesses in childhood.", "says": {"HSE": ["hse-my-child-2-5"], "AAP": ["aap-oral-health-policy"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "In the United States."}},
  {"id": "B1", "section": "brushing", "text": "Brush your child's teeth twice a day.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth", "hse-my-child-2-5"], "AAP": ["aap-toothbrushing-tips", "aap-brush-book-bed"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-preschoolers", "rcn-tooth-decay"], "1177": ["se-1177-borsta-tander"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-oral-care-preschooler"], "KH": ["kidshealth-teeth-1-5"]}, "range": {"1177": "no age given", "HPB": "no age given"}, "detail": {"NHS": "Last thing at night before bed, and at least once more.", "AAP": "Usually after breakfast and before bedtime: the toothbrush should be the last thing to touch the teeth each night.", "1177": "After breakfast and before bed."}},
  {"id": "B3", "section": "brushing", "text": "Brush for about 2 minutes.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-my-child-2-5"], "CPS": ["cps-healthy-teeth"], "KH": ["kidshealth-teeth-1-5"]}},
  {"id": "B4", "section": "brushing", "text": "Let your child have a go at brushing their own teeth.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "AAP": ["aap-brush-book-bed"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-preschoolers"], "1177": ["se-1177-borsta-tander"]}, "range": {"HSE": "no age given", "1177": "no age given"}, "detail": {"NHS": "While you supervise."}},
  {"id": "B4b", "section": "brushing", "text": "After your child has had a go, finish the brushing yourself.", "says": {"HSE": ["hse-childs-teeth"], "AAP": ["aap-brush-book-bed"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-preschoolers"], "1177": ["se-1177-borsta-tander"]}, "range": {"HSE": "no age given", "1177": "no age given"}, "detail": {"HSE": "To make sure no tooth surfaces are missed.", "CPS": "Making sure all tooth surfaces are clean.", "RCN": "Making sure all tooth surfaces are brushed properly."}},
  {"id": "B5", "section": "brushing", "text": "Your child needs an adult's help to brush their teeth properly.", "says": {"HSE": ["hse-childs-teeth", "hse-my-child-2-5"], "AAP": ["aap-toothbrushing-tips", "aap-oral-health-policy", "aap-brush-book-bed"], "RCN": ["rcn-dental-care-preschoolers"], "1177": ["se-1177-borsta-tander"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-oral-care-preschooler"], "KH": ["kidshealth-teeth-1-5"]}, "range": {"AAP": "no age given", "1177": "no age given", "HPB": "no age given"}, "detail": {"HSE": "Until at least age 7. When your child first brushes on their own, check on them every day.", "AAP": "Usually until about 8; help or supervise until they master it, usually at about 10.", "RCN": "Help and supervision until about 8.", "1177": "Until about 10 to 12, sometimes longer.", "HNZ": "Until 8 or 9.", "HPB": "Parents should still do the brushing until your child can do it properly on their own.", "KH": "An adult should brush your child's teeth until about 8."}},
  {"id": "B5s", "section": "brushing", "text": "Watch your child while they brush their teeth.", "says": {"NHS": ["nhs-childrens-teeth"], "AAP": ["aap-oral-health-policy"], "CPS": ["cps-healthy-teeth"], "HNZ": ["healthnz-he7012"]}, "range": {"AAP": "no age given", "HNZ": "no age given"}, "detail": {"AAP": "Help or supervise until they master it, usually at about 10.", "HNZ": "And make sure they don't eat the toothpaste."}},
  {"id": "B6", "section": "brushing", "text": "Brush gently, in small circles.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "AAP": ["aap-toothbrushing-tips"], "RCN": ["rcn-dental-care-preschoolers"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given"}},
  {"id": "B7", "section": "brushing", "text": "Brush all sides of every tooth, and along the gum line.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "RCN": ["rcn-dental-care-preschoolers"], "1177": ["se-1177-borsta-tander"]}, "range": {"NHS": "no age given", "HSE": "no age given", "1177": "no age given"}},
  {"id": "B8", "section": "brushing", "text": "Standing or sitting behind your child, and supporting their chin or head, makes their teeth easier to reach.", "says": {"HSE": ["hse-childs-teeth"], "RCN": ["rcn-dental-care-preschoolers"], "1177": ["se-1177-borsta-tander"]}, "range": {"HSE": "no age given", "1177": "no age given"}, "detail": {"1177": "From about 4 or 5, children can stand up for brushing."}},
  {"id": "B8m", "section": "brushing", "text": "Brushing in front of a mirror can help.", "says": {"NHS": ["nhs-childrens-teeth"], "RCN": ["rcn-dental-care-preschoolers"]}, "range": {"NHS": "no age given"}, "detail": {"NHS": "So your child can see where the brush is cleaning.", "RCN": "So you can see into your child's mouth."}},
  {"id": "B10", "section": "brushing", "text": "Make brushing fun, for example with a song, a game or a timer.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth", "hse-my-child-2-5"], "AAP": ["aap-toothbrushing-tips"], "RCN": ["rcn-dental-care-preschoolers"]}, "range": {"NHS": "no age given", "AAP": "no age given"}},
  {"id": "B12", "section": "brushing", "text": "Set a good example by looking after your own teeth.", "says": {"RCN": ["rcn-tooth-decay"], "HNZ": ["healthnz-he7012"]}, "range": {"HNZ": "no age given"}, "detail": {"HNZ": "Your child learns most about cleaning their teeth by copying you."}},
  {"id": "B13", "section": "brushing", "text": "If your child resists brushing, don't give up.", "says": {"HSE": ["hse-childs-teeth"], "1177": ["se-1177-borsta-tander"]}, "range": {"HSE": "no age given", "1177": "no age given"}, "detail": {"HSE": "Check the brush isn't too big, brush more slowly and gently, or try another place or time.", "1177": "It's often your child testing their own will. Try rubbing toothpaste onto the teeth with your fingers, or let your child brush first and then carry on yourself."}},
  {"id": "B14", "section": "brushing", "text": "Help your child floss their teeth too.", "says": {"AAP": ["aap-brush-book-bed"], "HPB": ["hpb-oral-care-preschooler"]}, "range": {"AAP": "no age given", "HPB": "no age given"}, "detail": {"AAP": "Once the teeth touch."}},
  {"id": "S1", "section": "brushing", "text": "Don't let your child run around with a toothbrush in their mouth: they could have an accident and hurt themselves.", "says": {"NHS": ["nhs-childrens-teeth"]}, "safety": true, "range": {"NHS": "no age given"}},
  {"id": "T1", "section": "toothpaste", "text": "Use a fluoride toothpaste.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth", "hse-my-child-2-5"], "AAP": ["aap-toothbrushing-tips"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-preschoolers"], "1177": ["se-1177-borsta-tander"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-teeth-1-5"]}, "range": {"NHS": "no age given", "AAP": "no age given", "1177": "no age given"}},
  {"id": "T11", "section": "toothpaste", "text": "Choose a toothpaste with a mild flavour.", "says": {"HSE": ["hse-childs-teeth"], "1177": ["se-1177-borsta-tander"]}, "range": {"HSE": "no age given", "1177": "no age given"}, "detail": {"HSE": "If your child refuses to brush, check the flavour isn't too strong or too minty.", "1177": "There are also toothpastes with no flavour that don't foam."}},
  {"id": "T3", "section": "toothpaste", "text": "Use a fluoride toothpaste of regular strength, not a low-fluoride one.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth", "hse-my-child-2-5"], "HNZ": ["healthnz-he7012"]}, "detail": {"NHS": "A children's toothpaste with 1,000 to 1,500 ppm fluoride (check the box).", "HSE": "Regular family toothpaste from age 2: low-fluoride children's toothpaste (for example 500 ppm) protects less. If you're unsure, ask your dentist.", "HNZ": "Regular strength, at least 1,000 ppm."}, "note": "Raising Children Network (Australia) differs: it says preschoolers should use a low-fluoride toothpaste unless a dentist advises otherwise."},
  {"id": "T2", "section": "toothpaste", "text": "Use a pea-sized amount of toothpaste.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth", "hse-my-child-2-5"], "AAP": ["aap-toothbrushing-tips", "aap-oral-health-policy", "aap-brush-book-bed"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-preschoolers"]}, "note": "Health New Zealand's book says half a pea-sized amount for children under 6, and a pea-sized amount from 6."},
  {"id": "T5", "section": "toothpaste", "text": "Teach your child to spit out the toothpaste after brushing, not swallow it.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth", "hse-my-child-2-5"], "AAP": ["aap-toothbrushing-tips", "aap-oral-health-policy", "aap-brush-book-bed"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-preschoolers"], "HNZ": ["healthnz-he7012"]}, "detail": {"AAP": "An adult should put the toothpaste on the brush, then keep it out of reach.", "HNZ": "Make sure your child isn't using too much toothpaste, or eating it."}},
  {"id": "T4", "section": "toothpaste", "text": "Don't rinse with water after brushing: the fluoride left on the teeth keeps protecting them.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth", "hse-my-child-2-5"], "AAP": ["aap-toothbrushing-tips", "aap-oral-health-policy", "aap-brush-book-bed"], "RCN": ["rcn-dental-care-preschoolers"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-teeth-1-5"]}},
  {"id": "T9", "section": "toothpaste", "text": "If your tap water has little or no fluoride, ask a doctor or dentist whether your child needs fluoride drops or tablets.", "says": {"AAP": ["aap-oral-health-policy"], "CPS": ["cps-healthy-teeth"]}, "range": {"AAP": "no age given", "CPS": "no age given"}, "detail": {"CPS": "Most children don't need fluoride supplements."}},
  {"id": "T7", "section": "toothpaste", "text": "Use a small toothbrush with soft bristles.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-my-child-2-5"], "AAP": ["aap-toothbrushing-tips"], "RCN": ["rcn-dental-care-preschoolers"], "1177": ["se-1177-borsta-tander"], "HNZ": ["healthnz-he7012"]}, "range": {"NHS": "no age given", "AAP": "no age given", "1177": "no age given", "HNZ": "no age given"}},
  {"id": "T8", "section": "toothpaste", "text": "Replace the toothbrush every few months, or sooner when the bristles are worn.", "says": {"HSE": ["hse-my-child-2-5"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-preschoolers"]}, "range": {"CPS": "no age given"}, "detail": {"HSE": "About every 3 months.", "RCN": "Every 3 to 4 months."}},
  {"id": "T10", "section": "toothpaste", "text": "After brushing, rinse the toothbrush and let it dry in the air.", "says": {"CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-preschoolers"]}, "range": {"CPS": "no age given"}, "detail": {"CPS": "Without touching other toothbrushes.", "RCN": "Upright, in an open container."}},
  {"id": "F1", "section": "food", "text": "Cut down on sugary foods and drinks, to protect your child's teeth.", "says": {"HSE": ["hse-childs-teeth", "hse-my-child-2-5"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-preschoolers", "rcn-tooth-decay"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-oral-care-preschooler"], "KH": ["kidshealth-teeth-1-5"]}, "range": {"CPS": "no age given", "HPB": "no age given"}, "detail": {"HSE": "Keep them to mealtimes only.", "HPB": "Don't give them often."}},
  {"id": "F3", "section": "food", "text": "Choose low-sugar, tooth-friendly snacks, such as vegetables, fruit or cheese.", "says": {"RCN": ["rcn-tooth-decay"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-oral-care-preschooler"], "KH": ["kidshealth-teeth-1-5"]}, "range": {"HPB": "no age given"}},
  {"id": "F4", "section": "food", "text": "Give teeth a rest between meals and snacks, rather than letting your child graze all day.", "says": {"RCN": ["rcn-tooth-decay"], "KH": ["kidshealth-teeth-1-5"]}, "detail": {"RCN": "Aim for 1½ to 2 hours between meals and snacks, including sweet drinks.", "KH": "Limit snacks to 2 or 3 a day."}},
  {"id": "F5", "section": "food", "text": "Water and plain milk are the best drinks for your child's teeth.", "says": {"HSE": ["hse-childs-teeth", "hse-my-child-2-5"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-teeth-1-5"]}, "range": {"HNZ": "no age given"}, "detail": {"HNZ": "Fluoridated water."}},
  {"id": "F7", "section": "food", "text": "When your child is thirsty between meals, offer water.", "says": {"HSE": ["hse-childs-teeth"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-tooth-decay"], "HPB": ["hpb-oral-care-preschooler"]}, "range": {"HSE": "no age given", "CPS": "no age given", "HPB": "no age given"}, "detail": {"HSE": "Or plain milk."}},
  {"id": "F6", "section": "food", "text": "Avoid sweet drinks, such as fruit juice, squash, fizzy drinks and flavoured milk.", "says": {"HSE": ["hse-childs-teeth"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-preschoolers", "rcn-tooth-decay"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-oral-care-preschooler"], "KH": ["kidshealth-teeth-1-5"]}, "range": {"HSE": "no age given", "CPS": "no age given", "HPB": "no age given"}, "detail": {"HSE": "If you give fruit juice or squash, keep it to mealtimes and dilute it well.", "HPB": "Don't give them often."}},
  {"id": "F8", "section": "food", "text": "Avoid putting your child to bed with a bottle.", "says": {"HSE": ["hse-childs-teeth"], "HNZ": ["healthnz-he7012"]}, "range": {"HSE": "no age given", "HNZ": "no age given"}, "detail": {"HSE": "A night-time bottle should have only water in it."}},
  {"id": "F9", "section": "food", "text": "Choose sugar-free medicines when you can.", "says": {"HSE": ["hse-childs-teeth", "hse-my-child-2-5"], "RCN": ["rcn-tooth-decay"]}},
  {"id": "D1", "section": "thumb", "text": "Sucking a thumb or a dummy for a long time can affect how the teeth grow.", "says": {"HSE": ["hse-my-child-2-5"], "HPB": ["hpb-oral-care-preschooler"]}, "range": {"HPB": "no age given"}, "detail": {"HSE": "And how the jaw develops.", "HPB": "It can push the teeth out of line."}},
  {"id": "D2", "section": "thumb", "text": "Don't scold or criticise your child for sucking their thumb or a dummy.", "says": {"HSE": ["hse-my-child-2-5"], "HPB": ["hpb-oral-care-preschooler"]}, "range": {"HPB": "no age given"}, "detail": {"HSE": "It could make them feel bad. Talk with them about any worries they have.", "HPB": "It may be how they soothe themselves."}},
  {"id": "D3", "section": "thumb", "text": "When your child tries to stop, encourage and praise them.", "says": {"HSE": ["hse-my-child-2-5"], "HPB": ["hpb-oral-care-preschooler"]}, "range": {"HPB": "no age given"}},
  {"id": "D4", "section": "thumb", "text": "In time, help your child give up sucking their thumb or a dummy.", "says": {"HSE": ["hse-my-child-2-5"], "HPB": ["hpb-oral-care-preschooler"]}, "range": {"HPB": "no age given"}, "detail": {"HSE": "But not while they are going through a stressful time.", "HPB": "As early as possible, and before the adult teeth come through."}, "note": "The Canadian Paediatric Society: if your child still sucks their thumb when the adult teeth start to come through, talk to your doctor or dentist."},
  {"id": "V1", "section": "dentist", "text": "Take your child for regular dental check-ups.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "AAP": ["aap-oral-health-policy", "aap-brush-book-bed"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-preschoolers", "rcn-tooth-decay"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-oral-care-preschooler"], "KH": ["kidshealth-teeth-1-5"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "HPB": "no age given"}, "detail": {"NHS": "As often as the dentist advises.", "HSE": "How often depends on your child's risk of tooth decay: ask your dentist.", "CPS": "Every 6 months, unless your dental professional suggests otherwise.", "RCN": "Dentists usually recommend every 6 to 12 months."}},
  {"id": "V3", "section": "dentist", "text": "Be positive with your child about going to the dentist.", "says": {"NHS": ["nhs-childrens-teeth"], "RCN": ["rcn-tooth-decay"], "HNZ": ["healthnz-he7012"]}, "range": {"NHS": "no age given", "HNZ": "no age given"}, "detail": {"NHS": "Make the trip fun, so your child doesn't worry about future visits."}},
  {"id": "V4", "section": "dentist", "text": "Children this age should be offered fluoride varnish on their teeth about every 6 months.", "says": {"NHS": ["nhs-childrens-teeth"], "AAP": ["aap-oral-health-policy"]}, "detail": {"NHS": "From age 3, at least twice a year.", "AAP": "Every 6 months until age 5, often from the paediatrician; every 3 months for children at higher risk of decay."}},
  {"id": "H1", "section": "help", "text": "White or brown spots on the teeth can be an early sign of tooth decay.", "says": {"AAP": ["aap-oral-health-policy"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-tooth-decay"]}, "range": {"AAP": "no age given", "CPS": "no age given"}, "note": "Health New Zealand's book suggests lifting your child's top lip once a month to check for signs of decay."},
  {"id": "H2", "section": "help", "text": "If you think your child has tooth decay, have a dentist look at their teeth.", "says": {"CPS": ["cps-healthy-teeth"], "RCN": ["rcn-tooth-decay"], "HNZ": ["healthnz-he7012"]}, "range": {"CPS": "no age given", "HNZ": "no age given"}, "detail": {"HNZ": "Straight away if the teeth don't look a normal white."}},
  {"id": "H3", "section": "help", "text": "If your child's gum or face swells, see a dentist or doctor straight away.", "says": {"RCN": ["rcn-tooth-decay"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}, "detail": {"RCN": "If your child's face swells, or they seem unwell (for example with a fever), and you think it's from their teeth. You can also go to a hospital emergency department.", "HNZ": "Also if your child is in a lot of pain."}},
  {"id": "H5", "section": "help", "text": "If your child injures a tooth in a fall or bump, take them to a dentist.", "says": {"HSE": ["hse-my-child-2-5"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-oral-care-preschooler"]}, "range": {"HPB": "no age given"}, "detail": {"HNZ": "Even if the teeth still look all right."}},
  {"id": "H6", "section": "help", "text": "If a baby tooth is knocked out, don't try to put it back.", "says": {"HSE": ["hse-my-child-2-5"], "HPB": ["hpb-oral-care-preschooler"]}, "safety": true, "range": {"HPB": "no age given"}, "detail": {"HPB": "It could damage the adult tooth under the gum."}},
  {"id": "H7", "section": "help", "text": "If an adult tooth is knocked out, put it back in its socket if you can, or keep it in milk, and go to a dentist straight away.", "says": {"HSE": ["hse-my-child-2-5"], "HPB": ["hpb-oral-care-preschooler"]}, "safety": true, "range": {"HPB": "no age given"}, "detail": {"HSE": "Children this age are less likely to have adult teeth yet.", "HPB": "Hold the tooth by the crown, not the root."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Teeth" },
  { id: "brushing", theme: "teeth", title: "Brushing", intro: "Brushing at bedtime, as part of the bedtime routine, is under Sleep." },
  { id: "toothpaste", theme: "teeth", title: "Toothpaste and toothbrushes" },
  { id: "food", theme: "teeth", title: "Food and drinks" },
  { id: "thumb", theme: "teeth", title: "Thumb-sucking and dummies" },
  { id: "dentist", theme: "teeth", title: "The dentist" },
  { id: "help", theme: "help", title: "Teeth" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 3–5 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "teeth", title: "Teeth", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [36, 60];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N1": {"CPS": [null], "RCN": [[36, 60]], "HPB": [null], "KH": [[12, 60]]},
  "N2": {"HSE": [[24, 60]], "CPS": [null], "HPB": [null]},
  "N4": {"CPS": [null], "HNZ": [null], "KH": [[12, 60]]},
  "N5": {"HSE": [[24, 60]], "AAP": [null]},
  "B1": {"NHS": [[36, 84]], "HSE": [[24, 60], null], "AAP": [[36, 84], null], "CPS": [[36, 60]], "RCN": [[0, 216], [36, 60]], "1177": [null], "HNZ": [[36, 60]], "HPB": [null], "KH": [[12, 60]]},
  "B3": {"NHS": [[36, 84]], "HSE": [[24, 60]], "CPS": [[36, 60]], "KH": [[12, 60]]},
  "B4": {"NHS": [[36, 84]], "HSE": [null], "AAP": [[36, 84]], "CPS": [[36, 60]], "RCN": [[36, 60]], "1177": [null]},
  "B4b": {"HSE": [null], "AAP": [[36, 84]], "CPS": [[36, 60]], "RCN": [[36, 60]], "1177": [null]},
  "B5": {"HSE": [[24, 60], null], "AAP": [null], "RCN": [[36, 60]], "1177": [null], "HNZ": [[36, 60]], "HPB": [null], "KH": [[12, 60]]},
  "B5s": {"NHS": [[36, 84]], "AAP": [null], "CPS": [[36, 60]], "HNZ": [null]},
  "B6": {"NHS": [null], "HSE": [null], "AAP": [null], "RCN": [[36, 60]]},
  "B7": {"NHS": [null], "HSE": [null], "RCN": [[36, 60]], "1177": [null]},
  "B8": {"HSE": [null], "RCN": [[36, 60]], "1177": [null]},
  "B8m": {"NHS": [null], "RCN": [[36, 60]]},
  "B10": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "RCN": [[36, 60]]},
  "B12": {"RCN": [[0, 216]], "HNZ": [null]},
  "B13": {"HSE": [null], "1177": [null]},
  "B14": {"AAP": [null], "HPB": [null]},
  "S1": {"NHS": [null]},
  "T1": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "CPS": [[36, 60]], "RCN": [[36, 60]], "1177": [null], "HNZ": [[36, 60]], "KH": [[12, 60]]},
  "T11": {"HSE": [null], "1177": [null]},
  "T3": {"NHS": [[36, 84]], "HSE": [[24, 60], null], "HNZ": [[36, 60], null]},
  "T2": {"NHS": [[36, 84]], "HSE": [[24, 60], null], "AAP": [[36, 84], [36, 216]], "CPS": [[36, 60], null], "RCN": [[36, 60]]},
  "T5": {"NHS": [[36, 84]], "HSE": [[24, 60], null], "AAP": [[36, 216], null], "CPS": [[36, 60]], "RCN": [[36, 60]], "HNZ": [[36, 60]]},
  "T4": {"NHS": [[36, 84]], "HSE": [[24, 60], null], "AAP": [[36, 216], null], "RCN": [[36, 60]], "HNZ": [[36, 60]], "KH": [[12, 60]]},
  "T9": {"AAP": [null], "CPS": [null]},
  "T7": {"NHS": [null], "HSE": [[24, 60]], "AAP": [null], "RCN": [[36, 60]], "1177": [null], "HNZ": [null]},
  "T8": {"HSE": [[24, 60]], "CPS": [null], "RCN": [[36, 60]]},
  "T10": {"CPS": [null], "RCN": [[36, 60]]},
  "F1": {"HSE": [[24, 60], null], "CPS": [null], "RCN": [[0, 216], [36, 60]], "HNZ": [[36, 60]], "HPB": [null], "KH": [[12, 60]]},
  "F3": {"RCN": [[0, 216]], "HNZ": [[36, 60]], "HPB": [null], "KH": [[12, 60]]},
  "F4": {"RCN": [[0, 216]], "KH": [[12, 60]]},
  "F5": {"HSE": [[24, 60], null], "HNZ": [null], "KH": [[12, 60]]},
  "F7": {"HSE": [null], "CPS": [null], "RCN": [[0, 216]], "HPB": [null]},
  "F6": {"HSE": [null], "CPS": [null], "RCN": [[0, 216], [36, 60]], "HNZ": [[36, 60]], "HPB": [null], "KH": [[12, 60]]},
  "F8": {"HSE": [null], "HNZ": [null]},
  "F9": {"HSE": [[24, 60], null], "RCN": [[0, 216]]},
  "D1": {"HSE": [[24, 60]], "HPB": [null]},
  "D2": {"HSE": [[24, 60]], "HPB": [null]},
  "D3": {"HSE": [[24, 60]], "HPB": [null]},
  "D4": {"HSE": [[24, 60]], "HPB": [null]},
  "V1": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[0, 216], [36, 60]], "HNZ": [[36, 60]], "HPB": [null], "KH": [[12, 60]]},
  "V3": {"NHS": [null], "RCN": [[0, 216]], "HNZ": [null]},
  "V4": {"NHS": [[36, 216]], "AAP": [[0, 60]]},
  "H1": {"AAP": [null], "CPS": [null], "RCN": [[0, 216]]},
  "H2": {"CPS": [null], "RCN": [[0, 216]], "HNZ": [null]},
  "H3": {"RCN": [[0, 216]], "HNZ": [null]},
  "H5": {"HSE": [[24, 60]], "HNZ": [[36, 60]], "HPB": [null]},
  "H6": {"HSE": [[24, 60]], "HPB": [null]},
  "H7": {"HSE": [[24, 60]], "HPB": [null]},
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

];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 12 Dec 2026; ledger: project files parenting/3-5y/owner-copies-3-5y.tsv and parenting/3-5y/round3/saved-2026-12-12.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
