// Toilet training and wet nights, 3–5 years (third to fifth birthday): what public health and professional bodies
// advise parents about finishing toilet training, accidents, bedwetting and when to get help.
// 11 Dec 2026: FIRST PASS by Claude (Opus 5.5, high effort), round 2 of the 3–5 years band (owner's "Pursue and
// complete the 4 remaining items as well", 11 Dec 2026). Not on any page yet. Every tick was matched by program to the
// owner's copy; the exact words are in the project file parenting/3-5y/toilet-3-5y-first-pass-quotes.md. This file is
// generated: change parenting/3-5y/scripts/build_toilet.py and toilet_ev.py (project files), not this file.
// INDEPENDENT CHECK by a separate session (Opus 5.5, 11 Dec 2026; project file
// parenting/3-5y/toilet-3-5y-independent-check.md), applied the same day: T1 (the NHS, AAP, CPS and HSE website toilet
// pages count as no age given: their 1-3 years spans came from onset sentences), T2 (Raising Children Network's 3-5
// years pages), T3, T4-T10, T11 a-c and e (new points G2, G25, G26, H10), T12, T13 (H6, G6). Not applied: T11d (boys
// take longer: agreed only from 4), T13 G8 range wording.
// Bodies: the NHS, Ireland's HSE (its book "My Child: 2 to 5 Years" and website), the American Academy of Pediatrics,
// the Canadian Paediatric Society, Raising Children Network (its 3-5 years pages), Sweden's 1177, Health New Zealand's
// book (3 to 5 years chapter) and KidsHealth NZ, counted by its own sentences (owner's decision, 10 Dec 2026 23:41 UTC).
// Raising Children Network's toilet training guide (18 months to 4 years) is left out by the age rule; most other
// toilet training and bedwetting pages give no age.
// Age rule and safeguard: as in sleep-3-5y.ts. Labels are worked out by labelFor() from the agreement rules in
// ../DECISIONS.md. Writing rules: one claim per point; never a claim no body makes; keep the limits bodies attach on
// the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "1177" | "HNZ"
  | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-potty-training", "nhs-bedwetting"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-toilet-training-when", "hse-toilet-training-how", "hse-toilet-training-night", "hse-my-child-2-5"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-toilet-positive", "aap-toilet-emotional", "aap-toilet-stages", "aap-toilet-plan", "aap-toilet-regression", "aap-toilet-right-age", "aap-bedwetting", "aap-toilet-accidents"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-toilet-learning", "cps-bedwetting"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-preschooler-sleep", "rcn-settling-in-preschool"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-pottan", "se-1177-sangvatning"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-toilet-training", "kidshealth-bedwetting"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["1177"];

export type Section = "expect" | "learning" | "setbacks" | "night" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/3-5y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "W1", "section": "expect", "text": "Every child learns to use the toilet at their own pace.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-when", "hse-my-child-2-5"], "AAP": ["aap-toilet-right-age", "aap-toilet-positive"], "CPS": ["cps-toilet-learning"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "D21", "section": "expect", "text": "Toilet training takes time: often weeks, sometimes months.", "says": {"HSE": ["hse-my-child-2-5"], "CPS": ["cps-toilet-learning"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}, "range": {"CPS": "no age given"}},
  {"id": "D6a", "section": "expect", "text": "Accidents are normal while your child is learning, and for a while after.", "says": {"NHS": ["nhs-potty-training"], "AAP": ["aap-toilet-accidents"], "CPS": ["cps-toilet-learning"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}, "range": {"NHS": "no age given", "CPS": "no age given"}, "detail": {"AAP": "Daytime accidents can go on for months after training seems complete, even at 3 or 4 years, and should start to tail off by about 6 months after training."}},
  {"id": "G1", "section": "expect", "text": "Staying dry at night usually comes later than staying dry in the day, sometimes much later.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-my-child-2-5"], "AAP": ["aap-toilet-stages", "aap-bedwetting", "aap-toilet-accidents"], "CPS": ["cps-toilet-learning", "cps-bedwetting"], "RCN": ["rcn-preschooler-sleep"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training", "kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "CPS": "no age given"}, "detail": {"HSE": "Night-time control generally comes months after daytime control.", "CPS": "It can be many months, even years."}},
  {"id": "G8", "section": "expect", "text": "Wetting the bed is common in young children, and still common at age 5.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-toilet-training-night", "hse-my-child-2-5"], "AAP": ["aap-toilet-stages", "aap-bedwetting"], "CPS": ["cps-bedwetting"], "RCN": ["rcn-preschooler-sleep"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-toilet-training", "kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}, "detail": {"HSE": "Most children are not reliably dry before their fifth birthday; 15% of 5-year-olds regularly wet the bed.", "AAP": "15% of 5- and 7-year-olds.", "CPS": "15% of 5-year-olds.", "RCN": "1 in 5 five-year-olds still wet overnight.", "HNZ": "About 1 in 10 five-year-olds.", "KH": "15% of 5-year-olds."}},
  {"id": "G9", "section": "expect", "text": "Most children grow out of bedwetting.", "says": {"NHS": ["nhs-bedwetting"], "AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "RCN": ["rcn-preschooler-sleep"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "G12", "section": "expect", "text": "Bedwetting often happens because a child doesn't wake up when their bladder is full.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "HSE": "its section on older children (4 to 6 years)", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "G10", "section": "expect", "text": "Bedwetting often runs in families.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "HSE": "its section on older children (4 to 6 years)", "CPS": "no age given"}},
  {"id": "G13", "section": "expect", "text": "Constipation can lead to bedwetting.", "says": {"NHS": ["nhs-bedwetting"], "AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "R1", "section": "learning", "text": "Let your child see you or other family members use the toilet.", "says": {"HSE": ["hse-toilet-training-when"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"]}, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "R3", "section": "learning", "text": "Read books about using the potty or toilet together.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-when"], "AAP": ["aap-toilet-right-age"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given"}},
  {"id": "R6", "section": "learning", "text": "Start toilet training at a calm time, not when a big change such as a new baby or a house move is coming.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how", "hse-my-child-2-5"], "AAP": ["aap-toilet-right-age"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}, "range": {"NHS": "no age given", "AAP": "no age given"}},
  {"id": "L1", "section": "learning", "text": "Let your child set the pace, and don't force them to learn.", "says": {"HSE": ["hse-my-child-2-5"], "CPS": ["cps-toilet-learning"], "KH": ["kidshealth-toilet-training"]}, "range": {"CPS": "no age given"}},
  {"id": "D3", "section": "learning", "text": "Don't force your child to sit on the potty or to stay there.", "says": {"HSE": ["hse-toilet-training-how", "hse-my-child-2-5"], "1177": ["se-1177-pottan"]}},
  {"id": "R4a", "section": "learning", "text": "Choose the words you'll use for wee and poo, and teach them to your child.", "says": {"HSE": ["hse-my-child-2-5"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"], "KH": ["kidshealth-toilet-training"]}, "range": {"AAP": "no age given", "CPS": "no age given"}},
  {"id": "R8", "section": "learning", "text": "Your child can use a potty, or the toilet with a child seat.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how", "hse-my-child-2-5"], "CPS": ["cps-toilet-learning"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}, "range": {"NHS": "no age given", "CPS": "no age given"}},
  {"id": "R8b", "section": "learning", "text": "On the toilet, give your child a step to climb up and rest their feet on.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how", "hse-my-child-2-5"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "R10", "section": "learning", "text": "Keep a potty or toilet within easy reach.", "says": {"HSE": ["hse-toilet-training-how", "hse-my-child-2-5"], "CPS": ["cps-toilet-learning"], "KH": ["kidshealth-toilet-training"]}, "range": {"CPS": "no age given"}},
  {"id": "R9", "section": "learning", "text": "Dress your child in clothes they can pull up and down easily.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how", "hse-my-child-2-5"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-settling-in-preschool"], "KH": ["kidshealth-toilet-training"]}, "range": {"NHS": "no age given", "CPS": "no age given"}},
  {"id": "D7w", "section": "learning", "text": "Pants instead of a nappy in the daytime help your child learn to use the potty or toilet.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-my-child-2-5"], "KH": ["kidshealth-toilet-training"]}, "range": {"NHS": "no age given"}, "detail": {"KH": "Stay consistent: switching back and forth to nappies can confuse children."}},
  {"id": "D7", "section": "learning", "text": "Bodies differ on pull-ups (disposable trainer pants) in the daytime.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how"], "AAP": ["aap-toilet-right-age"], "KH": ["kidshealth-toilet-training"]}, "differ": [{"text": "Stop nappies and disposable pull-ups in the day; switch to pants, or reusable or cloth training pants.", "bodies": ["NHS", "AAP"]}, {"text": "Pull-ups can be a useful step between nappies and pants.", "bodies": ["HSE", "KH"]}], "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given"}, "detail": {"NHS": "Stop using all types of nappies during the day, even pull-ups, and switch to pants. Have pants or reusable training pants ready.", "HSE": "Trainer pants can be useful when you start and can give your child confidence, but they are not essential. They should be a step towards underpants, not a replacement for nappies.", "AAP": "Switch to underwear when toilet training starts. Nappies and disposable training pants tell children they do not need to learn to use the toilet; some parents use thicker cloth training pants.", "KH": "Pull-ups help children get used to wearing underwear."}},
  {"id": "D1", "section": "learning", "text": "Make sitting on the potty part of the daily routine, for example after meals and naps and before bed.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how", "hse-my-child-2-5"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"], "1177": ["se-1177-pottan"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "D2", "section": "learning", "text": "Watch for signs that your child needs to go, and take them to the potty or toilet straight away.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how", "hse-my-child-2-5"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "D23", "section": "learning", "text": "Remind your child to go to the toilet regularly during the day: busy children can forget.", "says": {"NHS": ["nhs-bedwetting"], "KH": ["kidshealth-toilet-training", "kidshealth-bedwetting"]}, "range": {"NHS": "no age given"}, "detail": {"NHS": "Around 4 to 7 times a day, including just before bedtime."}},
  {"id": "D11", "section": "learning", "text": "A book or music can help your child relax while they sit.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how", "hse-my-child-2-5"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"], "1177": ["se-1177-pottan"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "D4", "section": "learning", "text": "Praise your child for each small step.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how", "hse-toilet-training-night", "hse-my-child-2-5"], "AAP": ["aap-toilet-right-age", "aap-toilet-plan", "aap-toilet-emotional"], "CPS": ["cps-toilet-learning"], "KH": ["kidshealth-toilet-training"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "D5", "section": "learning", "text": "A small reward, such as a sticker or a star chart, is optional.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-when", "hse-toilet-training-how", "hse-my-child-2-5"], "CPS": ["cps-toilet-learning"], "KH": ["kidshealth-toilet-training"]}, "range": {"NHS": "no age given", "CPS": "no age given"}, "detail": {"NHS": "For example, give your child a sticker or use a reward chart.", "HSE": "Reward charts are a good way to motivate. Keep praising too, and don't take a star away if your child is naughty or has an accident.", "CPS": "Praise your child often. Rewards are not necessary.", "KH": "For example, a star chart."}, "note": "The American Academy of Pediatrics' tip pages say to avoid treats and punishments, because rewarding keeps children from managing their own toileting. Two other pages on its site, adapted from its 2016 guide, mention a small reward or stickers on a chart."},
  {"id": "D13b", "section": "learning", "text": "Teach your child to wash their hands every time they use the potty or toilet.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how", "hse-my-child-2-5"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"], "1177": ["se-1177-pottan"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "D13a", "section": "learning", "text": "Teach girls to wipe from front to back.", "says": {"HSE": ["hse-toilet-training-how"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"]}, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "D12", "section": "learning", "text": "Boys can learn to wee sitting down first, and stand later.", "says": {"HSE": ["hse-toilet-training-how"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"]}, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "D14", "section": "learning", "text": "Let your child do what they can themselves, such as flushing the toilet.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-when", "hse-toilet-training-how"], "AAP": ["aap-toilet-right-age"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given"}},
  {"id": "D15", "section": "learning", "text": "Tell the people who look after your child, such as preschool staff, that you are toilet training.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how", "hse-my-child-2-5"], "AAP": ["aap-toilet-plan"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-settling-in-preschool"], "KH": ["kidshealth-toilet-training"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "D18", "section": "learning", "text": "When you go out, take spare pants and clothes.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how", "hse-my-child-2-5"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-settling-in-preschool"], "KH": ["kidshealth-toilet-training"]}, "range": {"NHS": "no age given", "CPS": "no age given"}},
  {"id": "R7", "section": "learning", "text": "Constipation can make toilet training harder.", "says": {"NHS": ["nhs-potty-training"], "CPS": ["cps-toilet-learning"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}, "range": {"NHS": "no age given", "CPS": "no age given"}},
  {"id": "R7b", "section": "learning", "text": "Plenty of water, and fibre from foods such as fruit, vegetables and wholegrains, help keep poo soft.", "says": {"HSE": ["hse-my-child-2-5"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "D16", "section": "learning", "text": "If it isn't working, or your child is unhappy, stop for a while and try again later.", "says": {"HSE": ["hse-toilet-training-how", "hse-my-child-2-5"], "AAP": ["aap-toilet-regression"], "CPS": ["cps-toilet-learning"], "KH": ["kidshealth-toilet-training"]}, "range": {"AAP": "no age given", "CPS": "no age given"}, "detail": {"HSE": "Stop and try again in 2 to 3 weeks.", "AAP": "There is no harm in setting the potty aside for a while if that would be a big relief to your child, though moving forward, however gradually, is usually best.", "CPS": "Take a break for about 1 to 3 months.", "KH": "Try again in a couple of weeks."}},
  {"id": "D6b", "section": "setbacks", "text": "Stay calm about accidents, and don't punish your child or get angry.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how", "hse-toilet-training-night", "hse-my-child-2-5"], "AAP": ["aap-toilet-right-age", "aap-toilet-plan"], "CPS": ["cps-toilet-learning"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}, "detail": {"HSE": "Getting annoyed can put your child off trying again."}},
  {"id": "B1", "section": "setbacks", "text": "A child who was dry may start wetting again after a change or stress, such as a new baby or moving house.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how", "hse-my-child-2-5"], "AAP": ["aap-toilet-regression", "aap-bedwetting"], "CPS": ["cps-toilet-learning"], "1177": ["se-1177-pottan"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-toilet-training", "kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}, "note": "If your child had been dry at night for 6 months or more, there can also be a physical cause: see When to get help."},
  {"id": "B3", "section": "setbacks", "text": "If that happens, stay calm and be encouraging.", "says": {"HSE": ["hse-toilet-training-how", "hse-my-child-2-5"], "AAP": ["aap-toilet-regression"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-toilet-training"]}, "range": {"AAP": "no age given"}},
  {"id": "G2", "section": "night", "text": "If your child still wets at night, it's fine to keep using a nappy or pull-ups at night.", "says": {"NHS": ["nhs-potty-training"], "AAP": ["aap-toilet-stages", "aap-bedwetting"], "CPS": ["cps-toilet-learning", "cps-bedwetting"], "RCN": ["rcn-preschooler-sleep"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}, "detail": {"AAP": "For as long as your child feels comfortable in them; or go back to training pants at night and try again another time.", "KH": "Protective underwear or absorbent bed pads may help."}},
  {"id": "G3", "section": "night", "text": "When your child regularly wakes up dry, you can try nights without a nappy.", "says": {"HSE": ["hse-toilet-training-night", "hse-my-child-2-5"], "CPS": ["cps-toilet-learning"], "1177": ["se-1177-pottan"]}, "range": {"CPS": "no age given"}, "detail": {"HSE": "It could take 3 to 4 weeks of dry nappies in the morning before you leave the nappy off at night.", "CPS": "After several dry nights in a row."}},
  {"id": "G25", "section": "night", "text": "Let your child know they can call you for help at night.", "says": {"NHS": ["nhs-bedwetting"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-preschooler-sleep"]}, "range": {"NHS": "no age given", "CPS": "no age given"}},
  {"id": "G4", "section": "night", "text": "Encourage a wee just before bed.", "says": {"NHS": ["nhs-potty-training", "nhs-bedwetting"], "HSE": ["hse-toilet-training-night", "hse-my-child-2-5"], "CPS": ["cps-bedwetting"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training", "kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "CPS": "no age given"}},
  {"id": "G14", "section": "night", "text": "Make sure your child drinks enough during the day.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given"}, "detail": {"HSE": "Water or milk only.", "KH": "Spread drinks through the day rather than having most of them in the evening."}},
  {"id": "G15", "section": "night", "text": "Avoid giving your child a lot to drink in the evening or just before bed.", "says": {"CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"CPS": "no age given"}, "note": "Ireland's Health Service Executive says there is no benefit in stopping drinks after 6pm (see below)."},
  {"id": "G6", "section": "night", "text": "Don't stop your child's drinks after 6pm to keep the bed dry: there is no benefit, and it can dehydrate them.", "says": {"HSE": ["hse-my-child-2-5"]}, "safety": true, "detail": {"HSE": "In its advice on night-time toilet training."}},
  {"id": "G16", "section": "night", "text": "Avoid drinks with caffeine, such as cola, tea and coffee.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "CPS": "no age given"}, "detail": {"NHS": "They can make your child pee more.", "HSE": "Avoid fizzy drinks, tea and coffee: they stimulate the bladder and increase the need to wee."}},
  {"id": "G17", "section": "night", "text": "Make the toilet easy to reach at night, for example with a night light.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "CPS": ["cps-bedwetting"], "RCN": ["rcn-preschooler-sleep"]}, "range": {"NHS": "no age given", "CPS": "no age given"}},
  {"id": "G5", "section": "night", "text": "Protect the mattress with a waterproof cover.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-toilet-training-night", "hse-my-child-2-5"], "AAP": ["aap-bedwetting"], "CPS": ["cps-toilet-learning", "cps-bedwetting"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "G7", "section": "night", "text": "Don't wake or carry your child to the toilet at night to keep the bed dry: it doesn't help in the long term.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-toilet-training-night", "hse-my-child-2-5"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "CPS": "no age given"}},
  {"id": "G18", "section": "night", "text": "Let your child know that wetting the bed isn't their fault.", "says": {"NHS": ["nhs-bedwetting"], "AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "G26", "section": "night", "text": "Tell your child that other children wet the bed too.", "says": {"AAP": ["aap-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"AAP": "no age given"}},
  {"id": "G11", "section": "night", "text": "Don't punish your child for wetting the bed, or get angry about it.", "says": {"NHS": ["nhs-bedwetting"], "AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "HNZ": ["healthnz-he7012"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "G19", "section": "night", "text": "Respond calmly to wet beds, without making a big issue of them.", "says": {"HSE": ["hse-my-child-2-5"], "AAP": ["aap-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"HSE": "its section on older children (4 to 6 years)", "AAP": "no age given"}},
  {"id": "G20", "section": "night", "text": "Praise or reward things your child can do, such as going to the toilet before bed, rather than dry nights.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given"}, "note": "Health New Zealand's book says to show your child you are really pleased when they are dry all night, and that a simple star chart can help."},
  {"id": "G21", "section": "night", "text": "Let your child help change a wet bed.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "AAP": ["aap-bedwetting"]}, "range": {"NHS": "no age given", "AAP": "no age given"}, "detail": {"AAP": "Not if your child sees it as a punishment."}},
  {"id": "G22", "section": "night", "text": "Help your child wash in the morning after a wet night.", "says": {"HSE": ["hse-my-child-2-5"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"CPS": "no age given"}},
  {"id": "G24", "section": "night", "text": "Young children who wet the bed usually need only reassurance and practical help, not treatment.", "says": {"CPS": ["cps-bedwetting"], "1177": ["se-1177-sangvatning"], "KH": ["kidshealth-bedwetting"]}, "range": {"CPS": "no age given"}, "note": "The American Academy of Pediatrics says medicines for bedwetting are for children 6 years and older."},
  {"id": "H1", "section": "help", "text": "Talk to your child health nurse or doctor if you are worried, or toilet training isn't working.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-night", "hse-my-child-2-5"], "AAP": ["aap-toilet-right-age"], "1177": ["se-1177-pottan", "se-1177-sangvatning"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-toilet-training"]}, "range": {"NHS": "no age given", "AAP": "no age given"}},
  {"id": "H2", "section": "help", "text": "If your child has been dry for months and starts wetting again, see a doctor or nurse.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-toilet-training-how", "hse-my-child-2-5"], "AAP": ["aap-toilet-regression", "aap-bedwetting"], "CPS": ["cps-toilet-learning", "cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "safety": true, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "CPS": "no age given"}, "detail": {"NHS": "After being dry for more than 6 months.", "HSE": "It may mean a bladder infection or constipation.", "AAP": "After being toilet trained for 6 months or longer: it may be a sign of a medical problem, such as an infection.", "CPS": "After 6 months or more of using the toilet well, or of dry nights.", "KH": "After at least 6 months of dry nights."}, "note": "Wetting again after a dry spell can also follow a change or stress (see \"Accidents and setbacks\")."},
  {"id": "H5", "section": "help", "text": "If your child often wets in the daytime as well, see a doctor or nurse.", "says": {"HSE": ["hse-my-child-2-5"], "AAP": ["aap-bedwetting", "aap-toilet-accidents"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "safety": true, "range": {"HSE": "its section on older children (4 to 6 years)", "CPS": "no age given"}, "detail": {"AAP": "Quite frequent daytime accidents in a 3-year-old, especially if they are not getting fewer, may signal a problem."}},
  {"id": "H6", "section": "help", "text": "See a doctor if your child has pain or burning when they wee, or a fever: it may be a urine infection.", "says": {"HSE": ["hse-my-child-2-5"], "AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "safety": true, "range": {"HSE": "its section on older children (4 to 6 years)", "AAP": "no age given", "CPS": "no age given"}, "detail": {"KH": "Promptly."}},
  {"id": "H10", "section": "help", "text": "Get advice if your child still isn't using the toilet as they get older.", "says": {"NHS": ["nhs-potty-training"], "CPS": ["cps-toilet-learning"]}, "range": {"NHS": "no age given", "CPS": "no age given"}, "detail": {"NHS": "If your child has almost started school and still needs help using the toilet.", "CPS": "If your child is not using the toilet by 4 years old."}},
  {"id": "H3", "section": "help", "text": "Get advice if your child seems constipated, or soils their pants.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-my-child-2-5"], "CPS": ["cps-toilet-learning"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training", "kidshealth-bedwetting"]}, "safety": true, "range": {"NHS": "no age given", "HSE": "its section on older children (4 to 6 years)", "CPS": "no age given"}},
  {"id": "H7", "section": "help", "text": "Talk to a doctor or nurse if bedwetting is upsetting your child.", "says": {"AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "1177": ["se-1177-sangvatning"], "KH": ["kidshealth-bedwetting"]}, "range": {"AAP": "no age given", "CPS": "no age given"}},
  {"id": "H9", "section": "help", "text": "If your child who wets the bed snores loudly or has pauses in their breathing while asleep, talk to a doctor or nurse.", "says": {"KH": ["kidshealth-bedwetting"]}, "safety": true, "note": "The sleep topic has the same advice for any child who snores loudly most nights."},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "expect", theme: "normal", title: "Toilet training and wet nights", intro: "Most bodies' toilet training and bedwetting pages give no age, or cover toddlers and preschoolers together. Raising Children Network's toilet training guide (18 months to 4 years) and bedwetting page (5 to 12 years) are for younger or older children, so only its pages for 3 to 5 years count here." },
  { id: "learning", theme: "toilet", title: "If your child is still learning" },
  { id: "setbacks", theme: "toilet", title: "Accidents and setbacks" },
  { id: "night", theme: "toilet", title: "Nights and bedwetting" },
  { id: "help", theme: "help", title: "Toilet training and wet nights" },
];

/** This topic, for the age page (themes.ts, and the 3–5 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "toilet", title: "Toilet training and wet nights", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: [],
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [36, 60];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "W1": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "CPS": [null], "1177": [[0, 60]], "KH": [[12, 60]]},
  "D21": {"HSE": [[24, 60]], "CPS": [null], "1177": [[0, 60]], "KH": [[12, 60]]},
  "D6a": {"NHS": [null], "AAP": [[36, 60]], "CPS": [null], "1177": [[0, 60]], "KH": [[12, 60]]},
  "G1": {"NHS": [null], "HSE": [[24, 60]], "AAP": [[36, 60], null], "CPS": [null], "RCN": [[36, 60]], "1177": [[0, 60]], "KH": [[0, 216], [12, 60]]},
  "G8": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "CPS": [null], "RCN": [[36, 60]], "HNZ": [[36, 60]], "KH": [[0, 216], [12, 60]]},
  "G9": {"NHS": [null], "AAP": [null], "CPS": [null], "RCN": [[36, 60]], "KH": [[0, 216]]},
  "G12": {"NHS": [null], "HSE": [[48, 72]], "AAP": [null], "CPS": [null], "KH": [[0, 216]]},
  "G10": {"NHS": [null], "HSE": [[48, 72]], "CPS": [null], "KH": [[0, 216]]},
  "G13": {"NHS": [null], "AAP": [null], "CPS": [null], "KH": [[0, 216]]},
  "R1": {"HSE": [null], "AAP": [null], "CPS": [null]},
  "R3": {"NHS": [null], "HSE": [null], "AAP": [null]},
  "R6": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "1177": [[0, 60]], "KH": [[12, 60]]},
  "L1": {"HSE": [[24, 60]], "CPS": [null], "KH": [[12, 60]]},
  "D3": {"HSE": [[24, 60], null], "1177": [[0, 60]]},
  "R4a": {"HSE": [[24, 60]], "AAP": [null], "CPS": [null], "KH": [[12, 60]]},
  "R8": {"NHS": [null], "HSE": [[24, 60], null], "CPS": [null], "1177": [[0, 60]], "KH": [[12, 60]]},
  "R8b": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "CPS": [null], "1177": [[0, 60]], "KH": [[12, 60]]},
  "R10": {"HSE": [[24, 60], null], "CPS": [null], "KH": [[12, 60]]},
  "R9": {"NHS": [null], "HSE": [[24, 60], null], "CPS": [null], "RCN": [[36, 60]], "KH": [[12, 60]]},
  "D7w": {"NHS": [null], "HSE": [[24, 60]], "KH": [[12, 60]]},
  "D7": {"NHS": [null], "HSE": [null], "AAP": [null], "KH": [[12, 60]]},
  "D1": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "CPS": [null], "1177": [[0, 60]]},
  "D2": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "CPS": [null], "1177": [[0, 60]], "KH": [[12, 60]]},
  "D23": {"NHS": [null], "KH": [[0, 216], [12, 60]]},
  "D11": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "CPS": [null], "1177": [[0, 60]]},
  "D4": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "CPS": [null], "KH": [[12, 60]]},
  "D5": {"NHS": [null], "HSE": [[24, 60], null], "CPS": [null], "KH": [[12, 60]]},
  "D13b": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "CPS": [null], "1177": [[0, 60]]},
  "D13a": {"HSE": [null], "AAP": [null], "CPS": [null]},
  "D12": {"HSE": [null], "AAP": [null], "CPS": [null]},
  "D14": {"NHS": [null], "HSE": [null], "AAP": [null]},
  "D15": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "CPS": [null], "RCN": [[36, 60]], "KH": [[12, 60]]},
  "D18": {"NHS": [null], "HSE": [[24, 60], null], "CPS": [null], "RCN": [[36, 60]], "KH": [[12, 60]]},
  "R7": {"NHS": [null], "CPS": [null], "1177": [[0, 60]], "KH": [[12, 60]]},
  "R7b": {"HSE": [[24, 60]], "KH": [[12, 60]]},
  "D16": {"HSE": [[24, 60], null], "AAP": [null], "CPS": [null], "KH": [[12, 60]]},
  "D6b": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "CPS": [null], "1177": [[0, 60]], "KH": [[12, 60]]},
  "B1": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "CPS": [null], "1177": [[0, 60]], "HNZ": [[36, 60]], "KH": [[0, 216], [12, 60]]},
  "B3": {"HSE": [[24, 60], null], "AAP": [null], "HNZ": [[36, 60]], "KH": [[12, 60]]},
  "G2": {"NHS": [null], "AAP": [null], "CPS": [null], "RCN": [[36, 60]], "1177": [[0, 60]], "KH": [[0, 216]]},
  "G3": {"HSE": [[24, 60], null], "CPS": [null], "1177": [[0, 60]]},
  "G25": {"NHS": [null], "CPS": [null], "RCN": [[36, 60]]},
  "G4": {"NHS": [null], "HSE": [[24, 60], null], "CPS": [null], "1177": [[0, 60]], "KH": [[0, 216], [12, 60]]},
  "G14": {"NHS": [null], "HSE": [[24, 60]], "KH": [[0, 216]]},
  "G15": {"CPS": [null], "KH": [[0, 216]]},
  "G6": {"HSE": [[24, 60]]},
  "G16": {"NHS": [null], "HSE": [[24, 60]], "CPS": [null], "KH": [[0, 216]]},
  "G17": {"NHS": [null], "HSE": [[24, 60]], "CPS": [null], "RCN": [[36, 60]]},
  "G5": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "CPS": [null], "1177": [[0, 60]], "KH": [[0, 216]]},
  "G7": {"NHS": [null], "HSE": [[24, 60], null], "CPS": [null], "KH": [[0, 216]]},
  "G18": {"NHS": [null], "AAP": [null], "CPS": [null], "KH": [[0, 216]]},
  "G26": {"AAP": [null], "KH": [[0, 216]]},
  "G11": {"NHS": [null], "AAP": [null], "CPS": [null], "HNZ": [[36, 60]]},
  "G19": {"HSE": [[48, 72]], "AAP": [null], "KH": [[0, 216]]},
  "G20": {"NHS": [null], "HSE": [[24, 60]], "KH": [[0, 216]]},
  "G21": {"NHS": [null], "HSE": [[24, 60]], "AAP": [null]},
  "G22": {"HSE": [[24, 60]], "CPS": [null], "KH": [[0, 216]]},
  "G24": {"CPS": [null], "1177": [[0, 72]], "KH": [[0, 216]]},
  "H1": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "1177": [[0, 60], [0, 72]], "HNZ": [[36, 60]], "KH": [[12, 60]]},
  "H2": {"NHS": [null], "HSE": [[48, 72], null], "AAP": [null], "CPS": [null], "KH": [[0, 216]]},
  "H5": {"HSE": [[48, 72]], "AAP": [[36, 60], null], "CPS": [null], "KH": [[0, 216]]},
  "H6": {"HSE": [[48, 72]], "AAP": [null], "CPS": [null], "KH": [[0, 216]]},
  "H10": {"NHS": [null], "CPS": [null]},
  "H3": {"NHS": [null], "HSE": [[48, 72]], "CPS": [null], "1177": [[0, 60], [48, 60]], "KH": [[0, 216], [12, 60]]},
  "H7": {"AAP": [null], "CPS": [null], "1177": [[0, 72]], "KH": [[0, 216]]},
  "H9": {"KH": [[0, 216]]},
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
  { ref: "aap-toilet-emotional", body: "AAP", flag: "last updated 2 Nov. 2009: older than 10 years" },
  { ref: "aap-toilet-stages", body: "AAP", flag: "last updated 2 Nov. 2009: older than 10 years" },
  { ref: "nhs-potty-training", body: "NHS", flag: "no date shown" },
  { ref: "aap-toilet-accidents", body: "AAP", flag: "last Updated 8/31/2016: older than 10 years" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 11 Dec 2026; ledger: project files parenting/3-5y/owner-copies-3-5y.tsv and parenting/3-5y/round2/saved-2026-12-11.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
