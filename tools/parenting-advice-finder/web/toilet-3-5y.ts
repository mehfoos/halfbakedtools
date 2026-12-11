// Toilet training and wet nights, 3–5 years (third to fifth birthday): what public health and professional bodies
// advise parents about finishing toilet training, accidents, bedwetting and when to get help.
// 11 Dec 2026: FIRST PASS by Claude (Opus 5.5, high effort), round 2 of the 3–5 years band (owner's "Pursue and
// complete the 4 remaining items as well", 11 Dec 2026). Not on any page yet. Every tick was matched by program to the
// owner's copy; the exact words are in the project file parenting/3-5y/toilet-3-5y-first-pass-quotes.md. This file is
// generated: change parenting/3-5y/scripts/build_toilet.py and toilet_ev.py (project files), not this file.
// Bodies: the NHS, Ireland's HSE (its book "My Child: 2 to 5 Years"), the American Academy of Pediatrics, the Canadian
// Paediatric Society, Sweden's 1177, Health New Zealand's book (3 to 5 years chapter) and KidsHealth NZ, counted by its
// own sentences (owner's decision, 10 Dec 2026 23:41 UTC). Most toilet training pages are for 18 months to 4 years and
// are left out by the age rule; the bedwetting pages mostly give no age.
// Age rule and safeguard: as in sleep-3-5y.ts. Labels are worked out by labelFor() from the agreement rules in
// ../DECISIONS.md. Writing rules: one claim per point; never a claim no body makes; keep the limits bodies attach on
// the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "1177" | "HNZ" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-bedwetting"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-my-child-2-5"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-bedwetting", "aap-toilet-accidents"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-bedwetting"] },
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
  {"id": "W1", "section": "expect", "text": "Every child learns to use the toilet at their own pace.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "D21", "section": "expect", "text": "Toilet training takes time: often weeks, sometimes months.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "D6a", "section": "expect", "text": "Accidents are normal while your child is learning, and for a while after.", "says": {"AAP": ["aap-toilet-accidents"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}, "detail": {"AAP": "Daytime accidents can go on for months after training seems complete, even at 3 or 4 years, and should start to tail off by about 6 months after training."}},
  {"id": "G1", "section": "expect", "text": "Staying dry at night usually comes later than staying dry in the day, sometimes much later.", "says": {"HSE": ["hse-my-child-2-5"], "AAP": ["aap-bedwetting", "aap-toilet-accidents"], "CPS": ["cps-bedwetting"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training", "kidshealth-bedwetting"]}, "range": {"CPS": "no age given"}, "detail": {"HSE": "Night-time control generally comes months after daytime control.", "CPS": "It can be many months, even years."}},
  {"id": "G8", "section": "expect", "text": "Wetting the bed is common in young children, and still common at age 5.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-toilet-training", "kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}, "detail": {"HSE": "Most children are not reliably dry before their fifth birthday; 15% of 5-year-olds regularly wet the bed.", "AAP": "15% of 5- and 7-year-olds.", "CPS": "15% of 5-year-olds.", "HNZ": "About 1 in 10 five-year-olds.", "KH": "15% of 5-year-olds."}},
  {"id": "G9", "section": "expect", "text": "Most children grow out of bedwetting.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "HSE": "its section on older children (4 to 6 years)", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "G12", "section": "expect", "text": "Bedwetting often happens because a child doesn't wake up when their bladder is full.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "HSE": "its section on older children (4 to 6 years)", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "G10", "section": "expect", "text": "Bedwetting often runs in families.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "HSE": "its section on older children (4 to 6 years)", "CPS": "no age given"}},
  {"id": "G13", "section": "expect", "text": "Constipation can lead to bedwetting.", "says": {"NHS": ["nhs-bedwetting"], "AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "R6", "section": "learning", "text": "Start toilet training at a calm time, not when a big change such as a new baby or a house move is coming.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "L1", "section": "learning", "text": "Let your child set the pace, and don't force them to learn.", "says": {"HSE": ["hse-my-child-2-5"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "D3", "section": "learning", "text": "Don't force your child to sit on the potty or to stay there.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-pottan"]}},
  {"id": "R4a", "section": "learning", "text": "Choose the words you'll use for wee and poo, and teach them to your child.", "says": {"HSE": ["hse-my-child-2-5"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "R8", "section": "learning", "text": "Your child can use a potty, or the toilet with a child seat.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "R8b", "section": "learning", "text": "On the toilet, give your child a step to climb up and rest their feet on.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "R10", "section": "learning", "text": "Keep a potty or toilet within easy reach.", "says": {"HSE": ["hse-my-child-2-5"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "R9", "section": "learning", "text": "Dress your child in clothes they can pull up and down easily.", "says": {"HSE": ["hse-my-child-2-5"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "D7w", "section": "learning", "text": "Pants instead of a nappy in the daytime help your child learn to use the potty or toilet.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}, "detail": {"KH": "Stay consistent: switching back and forth to nappies can confuse children."}},
  {"id": "D1", "section": "learning", "text": "Make sitting on the potty part of the daily routine, for example after meals and naps and before bed.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-pottan"]}},
  {"id": "D2", "section": "learning", "text": "Watch for signs that your child needs to go, and take them to the potty or toilet straight away.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "D23", "section": "learning", "text": "Remind your child to go to the toilet regularly during the day: busy children can forget.", "says": {"NHS": ["nhs-bedwetting"], "KH": ["kidshealth-toilet-training", "kidshealth-bedwetting"]}, "range": {"NHS": "no age given"}, "detail": {"NHS": "Around 4 to 7 times a day, including just before bedtime."}},
  {"id": "D11", "section": "learning", "text": "A book or music can help your child relax while they sit.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-pottan"]}},
  {"id": "D4", "section": "learning", "text": "Praise your child for each small step.", "says": {"HSE": ["hse-my-child-2-5"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "D5", "section": "learning", "text": "A star or reward chart can help.", "says": {"HSE": ["hse-my-child-2-5"], "KH": ["kidshealth-toilet-training"]}, "detail": {"HSE": "Keep praising too. Don't take a star away if your child is naughty or has an accident: they earned it."}},
  {"id": "D13b", "section": "learning", "text": "Teach your child to wash their hands every time they use the potty or toilet.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-pottan"]}},
  {"id": "D15", "section": "learning", "text": "Tell the people who look after your child, such as preschool staff, that you are toilet training.", "says": {"HSE": ["hse-my-child-2-5"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "D18", "section": "learning", "text": "When you go out, take spare pants and clothes.", "says": {"HSE": ["hse-my-child-2-5"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "R7", "section": "learning", "text": "Constipation can make toilet training harder.", "says": {"1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "R7b", "section": "learning", "text": "Plenty of water, and fibre from foods such as fruit, vegetables and wholegrains, help keep poo soft.", "says": {"HSE": ["hse-my-child-2-5"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "D16", "section": "learning", "text": "If it isn't working, or your child is unhappy, stop and try again in a couple of weeks.", "says": {"HSE": ["hse-my-child-2-5"], "KH": ["kidshealth-toilet-training"]}, "detail": {"HSE": "Stop and try again in 2 to 3 weeks."}},
  {"id": "D6b", "section": "setbacks", "text": "Stay calm about accidents and reassure your child; don't get angry.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}, "detail": {"HSE": "Getting annoyed can put your child off trying again."}},
  {"id": "B1", "section": "setbacks", "text": "A child who was dry may start wetting again after a change or stress, such as a new baby or moving house.", "says": {"HSE": ["hse-my-child-2-5"], "AAP": ["aap-bedwetting"], "1177": ["se-1177-pottan"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-toilet-training", "kidshealth-bedwetting"]}, "range": {"AAP": "no age given"}, "note": "If your child had been dry at night for 6 months or more, see the last section: there can be a physical cause."},
  {"id": "B3", "section": "setbacks", "text": "If that happens, stay calm and be encouraging.", "says": {"HSE": ["hse-my-child-2-5"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "G3", "section": "night", "text": "When your child regularly wakes up dry, you can try nights without a nappy.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-pottan"]}, "detail": {"HSE": "It could take 3 to 4 weeks of dry nappies in the morning before you leave the nappy off at night."}, "note": "The American Academy of Pediatrics says that if wetting starts again after some dry nights, you can go back to training pants at night and try again later."},
  {"id": "G4", "section": "night", "text": "Encourage a wee just before bed.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "CPS": ["cps-bedwetting"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training", "kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "CPS": "no age given"}},
  {"id": "G14", "section": "night", "text": "Make sure your child drinks enough during the day.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given"}, "detail": {"HSE": "Water or milk only.", "KH": "Spread drinks through the day rather than having most of them in the evening."}},
  {"id": "G15", "section": "night", "text": "Avoid giving your child a lot to drink just before bed.", "says": {"CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"CPS": "no age given"}, "note": "Ireland's Health Service Executive says there is no benefit in stopping drinks after 6pm (see below)."},
  {"id": "G6", "section": "night", "text": "Don't stop your child's drinks after 6pm to keep the bed dry: there is no benefit, and it can dehydrate them.", "says": {"HSE": ["hse-my-child-2-5"]}, "safety": true},
  {"id": "G16", "section": "night", "text": "Avoid drinks with caffeine, such as cola, tea and coffee: they make children wee more.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "CPS": "no age given"}},
  {"id": "G17", "section": "night", "text": "Make the toilet easy to reach at night, for example with a night light.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "CPS": ["cps-bedwetting"]}, "range": {"NHS": "no age given", "CPS": "no age given"}},
  {"id": "G5", "section": "night", "text": "Protect the mattress with a waterproof cover.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "G7", "section": "night", "text": "Don't wake or carry your child to the toilet at night to keep the bed dry: it doesn't help in the long term.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "CPS": "no age given"}},
  {"id": "G18", "section": "night", "text": "Let your child know that wetting the bed isn't their fault.", "says": {"NHS": ["nhs-bedwetting"], "AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "G11", "section": "night", "text": "Don't punish your child for wetting the bed, or get angry about it.", "says": {"NHS": ["nhs-bedwetting"], "AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "HNZ": ["healthnz-he7012"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "G19", "section": "night", "text": "Respond calmly to wet beds, without making a big issue of them.", "says": {"HSE": ["hse-my-child-2-5"], "AAP": ["aap-bedwetting"], "1177": ["se-1177-sangvatning"], "KH": ["kidshealth-bedwetting"]}, "range": {"HSE": "its section on older children (4 to 6 years)", "AAP": "no age given"}},
  {"id": "G20", "section": "night", "text": "Praise or reward things your child can do, such as going to the toilet before bed, rather than dry nights.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "KH": ["kidshealth-bedwetting"]}, "range": {"NHS": "no age given"}, "note": "Health New Zealand's book says to show your child you are really pleased when they are dry all night, and that a simple star chart can help."},
  {"id": "G21", "section": "night", "text": "Let your child help change a wet bed.", "says": {"HSE": ["hse-my-child-2-5"], "AAP": ["aap-bedwetting"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "Not if your child sees it as a punishment."}},
  {"id": "G22", "section": "night", "text": "Help your child wash in the morning after a wet night.", "says": {"HSE": ["hse-my-child-2-5"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"CPS": "no age given"}},
  {"id": "G24", "section": "night", "text": "Young children who wet the bed usually need only reassurance and practical help, not treatment.", "says": {"HSE": ["hse-my-child-2-5"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"HSE": "its section on older children (4 to 6 years)", "CPS": "no age given"}, "note": "The American Academy of Pediatrics says medicines for bedwetting are for children 6 years and older."},
  {"id": "H1", "section": "help", "text": "Talk to your child health nurse or doctor if you are worried, or toilet training isn't working.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-pottan", "se-1177-sangvatning"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "H2", "section": "help", "text": "If your child had been dry at night for 6 months or more and starts wetting the bed again, see a doctor or nurse.", "says": {"NHS": ["nhs-bedwetting"], "HSE": ["hse-my-child-2-5"], "AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "safety": true, "range": {"NHS": "no age given", "HSE": "its section on older children (4 to 6 years)", "AAP": "no age given", "CPS": "no age given"}, "note": "Wetting again after a dry spell can also follow a change or stress (see \"Accidents and setbacks\")."},
  {"id": "H5", "section": "help", "text": "If your child often wets in the daytime as well, see a doctor or nurse.", "says": {"HSE": ["hse-my-child-2-5"], "AAP": ["aap-bedwetting", "aap-toilet-accidents"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "safety": true, "range": {"HSE": "its section on older children (4 to 6 years)", "CPS": "no age given"}, "detail": {"AAP": "Quite frequent daytime accidents in a 3-year-old, especially if they are not getting fewer, may signal a problem."}},
  {"id": "H6", "section": "help", "text": "See a doctor if your child has pain or burning when they wee, or a fever: it may be a urine infection.", "says": {"HSE": ["hse-my-child-2-5"], "AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "safety": true, "range": {"HSE": "its section on older children (4 to 6 years)", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "H3", "section": "help", "text": "Get advice if your child seems constipated, or soils their pants.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training", "kidshealth-bedwetting"]}, "safety": true, "range": {"HSE": "its section on older children (4 to 6 years)"}},
  {"id": "H7", "section": "help", "text": "Talk to a doctor or nurse if bedwetting is upsetting your child.", "says": {"AAP": ["aap-bedwetting"], "CPS": ["cps-bedwetting"], "KH": ["kidshealth-bedwetting"]}, "range": {"AAP": "no age given", "CPS": "no age given"}},
  {"id": "H9", "section": "help", "text": "If your child who wets the bed snores loudly or has pauses in their breathing while asleep, talk to a doctor or nurse.", "says": {"KH": ["kidshealth-bedwetting"]}, "safety": true},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "expect", theme: "normal", title: "Toilet training and wet nights", intro: "Most bodies' pages here are about bedwetting and give no age, or cover toddlers and preschoolers together. Raising Children Network's toilet pages are for younger or older children, so it isn't counted here." },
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
  "W1": {"HSE": [[24, 60]], "1177": [[0, 60]], "KH": [[12, 60]]},
  "D21": {"HSE": [[24, 60]], "1177": [[0, 60]], "KH": [[12, 60]]},
  "D6a": {"AAP": [[36, 60]], "1177": [[0, 60]], "KH": [[12, 60]]},
  "G1": {"HSE": [[24, 60]], "AAP": [[36, 60], null], "CPS": [null], "1177": [[0, 60]], "KH": [[0, 216], [12, 60]]},
  "G8": {"NHS": [null], "HSE": [[24, 60]], "AAP": [null], "CPS": [null], "HNZ": [[36, 60]], "KH": [[0, 216], [12, 60]]},
  "G9": {"NHS": [null], "HSE": [[48, 72]], "AAP": [null], "CPS": [null], "KH": [[0, 216]]},
  "G12": {"NHS": [null], "HSE": [[48, 72]], "AAP": [null], "CPS": [null], "KH": [[0, 216]]},
  "G10": {"NHS": [null], "HSE": [[48, 72]], "CPS": [null], "KH": [[0, 216]]},
  "G13": {"NHS": [null], "AAP": [null], "CPS": [null], "KH": [[0, 216]]},
  "R6": {"HSE": [[24, 60]], "1177": [[0, 60]], "KH": [[12, 60]]},
  "L1": {"HSE": [[24, 60]], "KH": [[12, 60]]},
  "D3": {"HSE": [[24, 60]], "1177": [[0, 60]]},
  "R4a": {"HSE": [[24, 60]], "KH": [[12, 60]]},
  "R8": {"HSE": [[24, 60]], "1177": [[0, 60]], "KH": [[12, 60]]},
  "R8b": {"HSE": [[24, 60]], "1177": [[0, 60]], "KH": [[12, 60]]},
  "R10": {"HSE": [[24, 60]], "KH": [[12, 60]]},
  "R9": {"HSE": [[24, 60]], "KH": [[12, 60]]},
  "D7w": {"HSE": [[24, 60]], "1177": [[0, 60]], "KH": [[12, 60]]},
  "D1": {"HSE": [[24, 60]], "1177": [[0, 60]]},
  "D2": {"HSE": [[24, 60]], "1177": [[0, 60]], "KH": [[12, 60]]},
  "D23": {"NHS": [null], "KH": [[0, 216], [12, 60]]},
  "D11": {"HSE": [[24, 60]], "1177": [[0, 60]]},
  "D4": {"HSE": [[24, 60]], "KH": [[12, 60]]},
  "D5": {"HSE": [[24, 60]], "KH": [[12, 60]]},
  "D13b": {"HSE": [[24, 60]], "1177": [[0, 60]]},
  "D15": {"HSE": [[24, 60]], "KH": [[12, 60]]},
  "D18": {"HSE": [[24, 60]], "KH": [[12, 60]]},
  "R7": {"1177": [[0, 60]], "KH": [[12, 60]]},
  "R7b": {"HSE": [[24, 60]], "KH": [[12, 60]]},
  "D16": {"HSE": [[24, 60]], "KH": [[12, 60]]},
  "D6b": {"HSE": [[24, 60]], "1177": [[0, 60]], "KH": [[12, 60]]},
  "B1": {"HSE": [[24, 60]], "AAP": [null], "1177": [[0, 60]], "HNZ": [[36, 60]], "KH": [[0, 216], [12, 60]]},
  "B3": {"HSE": [[24, 60]], "HNZ": [[36, 60]], "KH": [[12, 60]]},
  "G3": {"HSE": [[24, 60]], "1177": [[0, 60]]},
  "G4": {"NHS": [null], "HSE": [[24, 60]], "CPS": [null], "1177": [[0, 60]], "KH": [[0, 216], [12, 60]]},
  "G14": {"NHS": [null], "HSE": [[24, 60]], "KH": [[0, 216]]},
  "G15": {"CPS": [null], "KH": [[0, 216]]},
  "G6": {"HSE": [[24, 60]]},
  "G16": {"NHS": [null], "HSE": [[24, 60]], "CPS": [null], "KH": [[0, 216]]},
  "G17": {"NHS": [null], "HSE": [[24, 60]], "CPS": [null]},
  "G5": {"NHS": [null], "HSE": [[24, 60]], "AAP": [null], "CPS": [null], "1177": [[0, 60]], "KH": [[0, 216]]},
  "G7": {"NHS": [null], "HSE": [[24, 60]], "CPS": [null], "KH": [[0, 216]]},
  "G18": {"NHS": [null], "AAP": [null], "CPS": [null], "KH": [[0, 216]]},
  "G11": {"NHS": [null], "AAP": [null], "CPS": [null], "HNZ": [[36, 60]]},
  "G19": {"HSE": [[48, 72]], "AAP": [null], "1177": [[0, 72]], "KH": [[0, 216]]},
  "G20": {"NHS": [null], "HSE": [[24, 60]], "KH": [[0, 216]]},
  "G21": {"HSE": [[24, 60]], "AAP": [null]},
  "G22": {"HSE": [[24, 60]], "CPS": [null], "KH": [[0, 216]]},
  "G24": {"HSE": [[48, 72]], "CPS": [null], "KH": [[0, 216]]},
  "H1": {"HSE": [[24, 60]], "1177": [[0, 60], [0, 72]], "HNZ": [[36, 60]], "KH": [[12, 60]]},
  "H2": {"NHS": [null], "HSE": [[48, 72]], "AAP": [null], "CPS": [null], "KH": [[0, 216]]},
  "H5": {"HSE": [[48, 72]], "AAP": [[36, 60], null], "CPS": [null], "KH": [[0, 216]]},
  "H6": {"HSE": [[48, 72]], "AAP": [null], "CPS": [null], "KH": [[0, 216]]},
  "H3": {"HSE": [[48, 72]], "1177": [[0, 60]], "KH": [[0, 216], [12, 60]]},
  "H7": {"AAP": [null], "CPS": [null], "KH": [[0, 216]]},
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

];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 11 Dec 2026; ledger: project files parenting/3-5y/owner-copies-3-5y.tsv and parenting/3-5y/round2/saved-2026-12-11.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [
  { id: "hse-my-child-2-5", file: "hse_my-child-2-to-5-years-2024.pdf" },
  { id: "kidshealth-toilet-training", file: "kidshealth_toilet-training.html" },
  { id: "kidshealth-bedwetting", file: "kidshealth_bedwetting.html" },
  { id: "nhs-bedwetting", file: "nhs_bedwetting-in-children.html" },
  { id: "cps-bedwetting", file: "cps_bedwetting.html" },
  { id: "aap-bedwetting", file: "aap_bedwetting.html" },
  { id: "aap-toilet-accidents", file: "aap_accidents-normal-or-a-problem.html" },
  { id: "se-1177-sangvatning", file: "1177_sangvatning-hos-barn.html" },
];
