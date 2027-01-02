// Toilet training, 1–3 years (first to third birthday): what public health and professional bodies advise parents.
// 6 Dec 2026: FIRST PASS by Claude (Fable 5.2, high effort) under the owner's delegation of parenting review calls
// (5 Dec 2026); INDEPENDENT CHECK by a separate session (Opus 5.5, 6 Dec 2026; project file
// parenting/1-3y/toilet-1-3y-independent-check.md, findings F1–F10), applied the same day by Claude (Opus 5.5).
// Not on any page yet. Every tick was matched by program to the owner's copy; the exact words are in the project
// file parenting/1-3y/toilet-1-3y-first-pass-quotes.md. This file is generated: change
// parenting/1-3y/scripts/build_toilet.py (project files), not this file.
// 2 Jan 2027: edited here by hand, not by the build script: KidsHealth (New Zealand) added, counted by its own sentences
// only, read from 18 months by its own words, and the NHS and CPS bedwetting pages (project file
// parenting/review-fixes-4-6/evidence_1_3y.py). Not counted: its "around 2 years old" and dry-nappy lines repeat RCN's.
// Bodies: nine have advice on this for the age (NHS, Ireland's HSE, the American Academy of Pediatrics, the Canadian
// Paediatric Society, Raising Children Network, the Netherlands Youth Institute, Sweden's 1177, Health New Zealand's
// book and Brazil's Caderneta da Criança, printed p. 46). Brazil's handbook was read in the Google Drive text view of
// the owner's copy, which is over the connector's download limit, so that read is not checked against its checksum.
// The Spanish Paediatric Association has a page ("Cómo enseñarle a usar el orinal", En Familia) that is not yet
// saved as an owner's copy, so it is not counted (limit). No toilet training page was found, by web search only, for
// Germany's National Centre for Early Prevention, Santé publique France, Singapore's Health Promotion Board or UNICEF.
// The Danish book for 0 to 2 years has only one sentence, on when control usually begins (about 2 to 3 years).
// Age (safeguard for wide bands, owner's decision of 6 Dec 2026, applied as in behaviour-1-3y.ts): every body but
// Sweden's 1177 gives its advice for children from about 18 months or later, so the topic as a whole is "from about
// 18 months" (TOPIC_AGE, said in the first section's intro), and a point states an age in its own text only when its
// agreement holds for less than that. Each body's pages are read with the starting age its own guide gives: NHS from
// 18 months; HSE usually 1½ to 3 years (its how-to and night pages give no age and are read with its first page);
// AAP from 18 months (signs of readiness at 18 to 24 months); CPS from 18 months; Raising Children Network 18 months
// to 4 years (its page's label); the Netherlands Youth Institute 2 to 4 years (most children start between 2 and 3);
// Health New Zealand from about 20 months (2 to 3 years for nights); Brazil 1½ to 2 and 2 to 3 years (its sections);
// 1177 from babyhood.
// Calls (for ../DECISIONS.md): two "Bodies differ" points: W4 (wait for signs of readiness or not: NHS and 1177 v five
// bodies; 1177 is on the NHS's side by reading, since it advises starting early, when it suits the family; the AAP
// says both and is in the note) and D7 (disposable pull-ups: NHS, AAP v HSE, Raising Children Network; both NHS and
// AAP allow reusable or cloth training pants). D5 (rewards) is shown as agreed that a small reward is optional: the
// check found that Canada's "Rewards are not necessary" doesn't contradict "a sticker can help", and the AAP's own
// pages point both ways (in the note). G6 (don't stop evening drinks) and H4 (signs of infection, Canada only) are
// shown on one body as safety-related. Three AAP pages are dated 2009 (flagged).
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "NL" | "1177"
  | "HNZ" | "BR"
  | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-potty-training", "nhs-bedwetting"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-toilet-training-when", "hse-toilet-training-how", "hse-toilet-training-night"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-toilet-right-age", "aap-toilet-positive", "aap-toilet-plan", "aap-toilet-regression", "aap-toilet-stages", "aap-toilet-emotional"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-toilet-learning", "cps-bedwetting"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-toilet-training"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-peuter-zindelijk-worden"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-pottan"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012"] },
  { code: "BR", name: "Ministry of Health (Ministério da Saúde)", country: "Brazil", refs: ["br-caderneta-crianca-7ed"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-toilet-training", "kidshealth-bedwetting"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "1177", "BR"];

export type Section = "when" | "prepare" | "doing" | "night" | "setbacks" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project file parenting/1-3y/scripts/build_behaviour.py): one point per line.
export const POINTS: Point[] = [
  {"id": "W1", "section": "when", "text": "Every child learns to use the potty or toilet at their own pace.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-when"], "AAP": ["aap-toilet-right-age", "aap-toilet-positive"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "NL": ["nji-peuter-zindelijk-worden"], "1177": ["se-1177-pottan"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-toilet-training"]}, "range": {"NL": "mostly 2 to 3 years", "HNZ": "about 20 months to 3 years"}},
  {"id": "W2", "section": "when", "text": "Children are often ready to start toilet training between about 18 months and 3 years; some are later.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-when"], "AAP": ["aap-toilet-right-age"], "RCN": ["rcn-toilet-training"], "NL": ["nji-peuter-zindelijk-worden"], "HNZ": ["healthnz-he7012"]}, "range": {"NL": "mostly 2 to 3 years", "HNZ": "about 20 months to 3 years"}, "detail": {"NHS": "Almost all children can be potty trained between 18 months and 2½ years.", "HSE": "Usually ready to learn between 1½ and 3 years.", "AAP": "Signs of bladder and bowel control generally show between 18 and 24 months; the average age to start in the United States is between 2 and 3 years.", "RCN": "Might be ready from around 2 years; some children show signs earlier, and some later.", "NL": "Most children start between 2 and 3 years.", "HNZ": "Ready to start any time between about 20 months and about 3 years."}, "note": "The Canadian Paediatric Society says some children are ready as young as 18 months, but most start between 2 and 4 years."},
  {"id": "W3", "section": "when", "text": "Staying dry for a couple of hours or more is one sign that a child may be ready.", "says": {"HSE": ["hse-toilet-training-when"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "NL": ["nji-peuter-zindelijk-worden"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}, "range": {"NL": "mostly 2 to 3 years"}},
  {"id": "W3b", "section": "when", "text": "Being able to follow simple instructions is another sign.", "says": {"HSE": ["hse-toilet-training-when"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "NL": ["nji-peuter-zindelijk-worden"], "KH": ["kidshealth-toilet-training"]}, "range": {"NL": "mostly 2 to 3 years"}},
  {"id": "W4", "section": "when", "text": "Bodies differ on whether to wait for signs that your child is ready before you start.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-when"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "NL": ["nji-peuter-zindelijk-worden"], "1177": ["se-1177-pottan"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-toilet-training"]}, "differ": [{"text": "You can start when it suits you, even before your child shows signs.", "bodies": ["NHS", "1177"]}, {"text": "Start when your child shows signs of being ready.", "bodies": ["HSE", "CPS", "RCN", "NL", "HNZ", "KH"]}], "range": {"NL": "mostly 2 to 3 years", "HNZ": "about 20 months to 3 years"}, "detail": {"NHS": "The best thing to do is to start: you do not need to wait for your child to show signs or ask to use a potty. Waiting for the perfect time can mean putting it off for longer than you need to.", "HSE": "You'll know your child is ready when they show signs such as staying dry for 2 hours and letting you know when they need to go.", "CPS": "Follow your child's cues through each step. If the first try doesn't work, your child might not be ready.", "RCN": "Not all the signs need to be there: a general trend will let you know when it's time to start.", "NL": "As long as your child shows no interest, there is no point in starting.", "1177": "It is good to start before your child has started walking, at a time that suits you and your family. Around one year can be a good age to try, because children that age like to imitate.", "HNZ": "The right time is when your child knows when they are wet or dirty and is beginning to try to do things without your help.", "KH": "Look for a general pattern of signs to know when it's time to begin: your child doesn't need to show all of them."}, "note": "The American Academy of Pediatrics lists signs of readiness and also says toilet training can begin as soon as parents and children want to start. 1177 also lists signs that children between 1 and 2 years usually show when they are ready to stop nappies."},
  {"id": "R11", "section": "prepare", "text": "Tell your child what is going to happen.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-when"], "AAP": ["aap-toilet-right-age"]}},
  {"id": "R1", "section": "prepare", "text": "Let your child see you or other family members use the toilet.", "says": {"HSE": ["hse-toilet-training-when"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"]}},
  {"id": "R3", "section": "prepare", "text": "Read books about using the potty together.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-when"], "AAP": ["aap-toilet-right-age"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "R5", "section": "prepare", "text": "Use a doll or soft toy to show how the potty is used.", "says": {"NHS": ["nhs-potty-training"], "CPS": ["cps-toilet-learning"]}},
  {"id": "R4a", "section": "prepare", "text": "Choose the words your family will use for going to the toilet, and teach them to your child.", "says": {"AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "R4b", "section": "prepare", "text": "Avoid words like 'dirty' or 'stinky', which can make a child feel bad about it.", "says": {"AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"]}},
  {"id": "R2", "section": "prepare", "text": "Start changing nappies in the bathroom, so your child links wee and poo with the toilet.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-when"]}},
  {"id": "R6", "section": "prepare", "text": "Start at a calm time, not when a big change such as a new baby or a house move is coming.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how"], "AAP": ["aap-toilet-right-age"], "RCN": ["rcn-toilet-training"], "NL": ["nji-peuter-zindelijk-worden"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}, "range": {"NL": "mostly 2 to 3 years"}},
  {"id": "R8", "section": "prepare", "text": "You can use a potty, or the toilet with a child seat.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "NL": ["nji-peuter-zindelijk-worden"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}, "range": {"NL": "mostly 2 to 3 years"}},
  {"id": "R8b", "section": "prepare", "text": "On the toilet, give your child a step or stool to rest their feet on.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "R10", "section": "prepare", "text": "Keep the potty somewhere easy to reach.", "says": {"HSE": ["hse-toilet-training-how"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "R9", "section": "prepare", "text": "Dress your child in clothes that are easy to pull up and down.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "R7", "section": "prepare", "text": "Constipation can make toilet training harder.", "says": {"NHS": ["nhs-potty-training"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "D17", "section": "prepare", "text": "Start on days when you can stay at home.", "says": {"HSE": ["hse-toilet-training-how"], "RCN": ["rcn-toilet-training"], "KH": ["kidshealth-toilet-training"]}, "detail": {"HSE": "Set aside 3 to 4 days when you are at home."}},
  {"id": "D15", "section": "prepare", "text": "Tell the other people who look after your child, such as nursery or a childminder, that you are toilet training.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how"], "AAP": ["aap-toilet-plan"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "D1", "section": "doing", "text": "Make sitting on the potty part of the daily routine, for example after waking, after meals and before bed.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "NL": ["nji-peuter-zindelijk-worden"], "1177": ["se-1177-pottan"]}, "range": {"NL": "mostly 2 to 3 years"}},
  {"id": "D1p", "section": "doing", "text": "A poo is more likely soon after eating, so that is a good time to try.", "says": {"HSE": ["hse-toilet-training-how"], "RCN": ["rcn-toilet-training"], "1177": ["se-1177-pottan"]}},
  {"id": "D2", "section": "doing", "text": "Watch for signs that your child needs to go, and take them to the potty.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "1177": ["se-1177-pottan"], "BR": ["br-caderneta-crianca-7ed"], "KH": ["kidshealth-toilet-training"]}, "range": {"BR": "1½ to 2 years"}},
  {"id": "D3", "section": "doing", "text": "Don't force your child to sit on the potty, or to stay there.", "says": {"HSE": ["hse-toilet-training-how"], "RCN": ["rcn-toilet-training"], "1177": ["se-1177-pottan"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"BR": "1½ to 2 years"}, "detail": {"RCN": "If nothing happens after 3 to 5 minutes, let your child get off: sitting for too long can feel like punishment."}},
  {"id": "D22", "section": "doing", "text": "Don't put pressure on your child: stress or a battle of wills can make them resist.", "says": {"AAP": ["aap-toilet-right-age", "aap-toilet-emotional"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "NL": ["nji-peuter-zindelijk-worden"], "1177": ["se-1177-pottan"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"NL": "mostly 2 to 3 years"}},
  {"id": "D4", "section": "doing", "text": "Praise your child for trying, not only when something happens in the potty.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how", "hse-toilet-training-night"], "AAP": ["aap-toilet-right-age", "aap-toilet-plan", "aap-toilet-emotional"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "NL": ["nji-peuter-zindelijk-worden"]}, "range": {"NL": "mostly 2 to 3 years"}},
  {"id": "D5", "section": "doing", "text": "A small reward, such as a sticker or a reward chart, is optional.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-when", "hse-toilet-training-how"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-toilet-training"]}, "range": {"HNZ": "2 to 3 years"}, "detail": {"NHS": "For example, give your child a sticker or use a reward chart.", "HSE": "Reward every little step. A reward chart may help your child stay motivated.", "CPS": "Praise your child often. Rewards are not necessary.", "RCN": "You could start a reward chart for using the potty or toilet.", "HNZ": "Reward them for getting it right.", "KH": "Fun rewards for using the toilet, such as a star chart."}, "note": "The American Academy of Pediatrics' tip pages say to avoid treats and punishments, because rewarding keeps children from managing their own toileting. Two other pages on its site, adapted from its 2016 guide, mention a small reward or stickers on a chart."},
  {"id": "D7", "section": "doing", "text": "Bodies differ on pull-ups (disposable trainer pants) in the daytime.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how"], "AAP": ["aap-toilet-right-age"], "RCN": ["rcn-toilet-training"], "KH": ["kidshealth-toilet-training"]}, "differ": [{"text": "Stop nappies and disposable pull-ups in the day; switch to pants, or reusable or cloth training pants.", "bodies": ["NHS", "AAP"]}, {"text": "Pull-ups can be a useful step between nappies and pants.", "bodies": ["HSE", "RCN", "KH"]}], "detail": {"NHS": "Stop using all types of nappies during the day, even pull-ups, and switch to pants. Have pants or reusable training pants ready.", "HSE": "Trainer pants can be useful when you start and can give your child confidence, but they are not essential. They should be a step towards underpants, not a replacement for nappies.", "AAP": "Switch to underwear when toilet training starts. Nappies and disposable training pants tell children they do not need to learn to use the toilet; some parents use thicker cloth training pants.", "RCN": "Pull-ups might help your child get used to wearing underwear.", "KH": "Pull-ups help children get used to wearing underwear."}, "note": "The Canadian Paediatric Society suggests cotton underpants or training pants once a child has used the potty successfully for at least a week."},
  {"id": "D7w", "section": "doing", "text": "Wearing pants instead of a nappy helps your child notice when they are wet.", "says": {"NHS": ["nhs-potty-training"], "RCN": ["rcn-toilet-training"], "1177": ["se-1177-pottan"], "BR": ["br-caderneta-crianca-7ed"]}, "range": {"BR": "1½ to 2 years"}},
  {"id": "D8", "section": "doing", "text": "Give your child some time without a nappy.", "says": {"NHS": ["nhs-potty-training"], "NL": ["nji-peuter-zindelijk-worden"], "1177": ["se-1177-pottan"]}, "range": {"NL": "mostly 2 to 3 years"}, "detail": {"NHS": "Around 30 minutes of nappy-free time after a wee or poo, while getting ready for potty training."}},
  {"id": "D9", "section": "doing", "text": "Summer can be an easier time to start, when your child can wear less (agreed for 2-year-olds).", "says": {"NL": ["nji-peuter-zindelijk-worden"], "1177": ["se-1177-pottan"]}, "range": {"NL": "mostly 2 to 3 years"}},
  {"id": "D11", "section": "doing", "text": "A book or a song can help your child relax while they sit.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"], "1177": ["se-1177-pottan"]}},
  {"id": "D10", "section": "doing", "text": "Go with your child to the potty or toilet, and don't leave them to manage alone.", "says": {"HSE": ["hse-toilet-training-how"], "CPS": ["cps-toilet-learning"]}},
  {"id": "D12", "section": "doing", "text": "Boys can learn to wee sitting down first, and stand later.", "says": {"HSE": ["hse-toilet-training-how"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"]}},
  {"id": "D13b", "section": "doing", "text": "Teach your child to wash their hands every time they use the potty or toilet.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "1177": ["se-1177-pottan"], "HNZ": ["healthnz-he7012"]}, "range": {"HNZ": "about 20 months to 3 years"}},
  {"id": "D13a", "section": "doing", "text": "Wipe girls from front to back.", "says": {"HSE": ["hse-toilet-training-how"], "AAP": ["aap-toilet-right-age"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"]}},
  {"id": "D13c", "section": "doing", "text": "Expect to help with wiping for some time yet.", "says": {"CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "1177": ["se-1177-pottan"]}},
  {"id": "D14", "section": "doing", "text": "Let your child do what they can themselves, such as pulling their pants up and down or flushing.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-when", "hse-toilet-training-how"], "AAP": ["aap-toilet-right-age"]}},
  {"id": "D18", "section": "doing", "text": "When you go out, take spare clothes.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "D19", "section": "doing", "text": "If your child will wee in the potty but wants a nappy to poo, you can let them for now.", "says": {"CPS": ["cps-toilet-learning"], "NL": ["nji-peuter-zindelijk-worden"], "1177": ["se-1177-pottan"]}, "range": {"NL": "mostly 2 to 3 years"}},
  {"id": "D20", "section": "doing", "text": "Learning to poo in the potty can take longer than weeing.", "says": {"AAP": ["aap-toilet-stages"], "RCN": ["rcn-toilet-training"], "NL": ["nji-peuter-zindelijk-worden"]}, "range": {"NL": "mostly 2 to 3 years"}},
  {"id": "D21", "section": "doing", "text": "Toilet training can take days, weeks or months.", "says": {"CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}, "detail": {"CPS": "It can take between 3 and 6 months before a child is out of nappies for good."}},
  {"id": "D16", "section": "doing", "text": "If it isn't working or your child is unhappy, stop and try again later.", "says": {"HSE": ["hse-toilet-training-how"], "AAP": ["aap-toilet-regression"], "CPS": ["cps-toilet-learning"], "NL": ["nji-peuter-zindelijk-worden"], "KH": ["kidshealth-toilet-training"]}, "range": {"NL": "mostly 2 to 3 years"}, "detail": {"HSE": "Stop and try again in 2 to 3 weeks.", "AAP": "There is no harm in setting the potty aside for a while if that would be a big relief to your child, though moving forward, however gradually, is usually best.", "CPS": "Take a break for about 1 to 3 months.", "NL": "Wait a few weeks or months and try again.", "KH": "Stop and try again in a couple of weeks."}},
  {"id": "G1", "section": "night", "text": "Staying dry at night usually comes later than in the day, sometimes by months or years.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-night"], "AAP": ["aap-toilet-stages"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "NL": ["nji-peuter-zindelijk-worden"], "1177": ["se-1177-pottan"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-toilet-training"]}, "range": {"NL": "mostly 2 to 3 years", "HNZ": "2 to 3 years"}},
  {"id": "G2", "section": "night", "text": "Keep using nappies for naps and nights at first.", "says": {"NHS": ["nhs-potty-training"], "AAP": ["aap-toilet-stages"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "1177": ["se-1177-pottan"]}},
  {"id": "G3", "section": "night", "text": "When your child has been waking up dry regularly, you can try nights without a nappy.", "says": {"HSE": ["hse-toilet-training-night"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "NL": ["nji-peuter-zindelijk-worden"], "1177": ["se-1177-pottan"], "HNZ": ["healthnz-he7012"]}, "range": {"NL": "mostly 2 to 3 years", "HNZ": "2 to 3 years"}, "detail": {"HSE": "After your child has woken up dry for 3 to 4 weeks.", "CPS": "After several dry nights in a row.", "NL": "After waking with a dry nappy four or five times in a row."}, "note": "The NHS says the same about naps: once your child regularly stays dry when they nap, you can try pants at nap time."},
  {"id": "G4", "section": "night", "text": "Encourage a wee just before bed.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-night"], "RCN": ["rcn-toilet-training"], "NL": ["nji-peuter-zindelijk-worden"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"], "CPS": ["cps-bedwetting"]}, "range": {"NL": "mostly 2 to 3 years", "CPS": "no age given"}},
  {"id": "G5", "section": "night", "text": "Protect the mattress with a waterproof cover or sheet.", "says": {"HSE": ["hse-toilet-training-night"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-bedwetting"], "NHS": ["nhs-bedwetting"]}, "range": {"KH": "no age given", "NHS": "no age given"}},
  {"id": "G8", "section": "night", "text": "Wetting the bed is still common at age 5.", "says": {"HSE": ["hse-toilet-training-night"], "AAP": ["aap-toilet-stages"], "RCN": ["rcn-toilet-training"], "KH": ["kidshealth-bedwetting"], "CPS": ["cps-bedwetting"]}, "range": {"KH": "no age given", "CPS": "no age given"}},
  {"id": "G6", "section": "night", "text": "Don't stop your child drinking after 6pm to keep the bed dry: there is no benefit, it is bad for the bladder and it can dehydrate them.", "says": {"HSE": ["hse-toilet-training-night"]}, "safety": true, "detail": {"HSE": "\"There is no benefit in stopping your child drinking after 6pm. It's bad for your child's bladder and can dehydrate them.\" This is for children who are starting nights without a nappy."}},
  {"id": "D6a", "section": "setbacks", "text": "Accidents are a normal part of learning.", "says": {"NHS": ["nhs-potty-training"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "NL": ["nji-peuter-zindelijk-worden"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}, "range": {"NL": "mostly 2 to 3 years"}},
  {"id": "D6b", "section": "setbacks", "text": "Don't punish your child or get angry about accidents: stay calm and clean up.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how", "hse-toilet-training-night"], "AAP": ["aap-toilet-right-age", "aap-toilet-plan"], "CPS": ["cps-toilet-learning"], "RCN": ["rcn-toilet-training"], "NL": ["nji-peuter-zindelijk-worden"], "1177": ["se-1177-pottan"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-toilet-training"]}, "range": {"NL": "mostly 2 to 3 years", "HNZ": "2 to 3 years"}},
  {"id": "B1", "section": "setbacks", "text": "A child who was doing well may start having accidents again after a change or stress, such as a new baby or moving house.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-how"], "AAP": ["aap-toilet-regression"], "CPS": ["cps-toilet-learning"], "NL": ["nji-peuter-zindelijk-worden"], "1177": ["se-1177-pottan"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-toilet-training"]}, "range": {"NL": "mostly 2 to 3 years", "HNZ": "2 to 3 years"}, "note": "If a child who has been dry for a while starts wetting again, there can also be a physical cause: see When to get help."},
  {"id": "B3", "section": "setbacks", "text": "If that happens, be understanding and encouraging.", "says": {"HSE": ["hse-toilet-training-how"], "AAP": ["aap-toilet-regression"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-toilet-training"]}, "range": {"HNZ": "2 to 3 years"}},
  {"id": "H1", "section": "help", "text": "Talk to your health visitor, nurse or doctor if you are worried or finding toilet training hard.", "says": {"NHS": ["nhs-potty-training"], "HSE": ["hse-toilet-training-night"], "AAP": ["aap-toilet-right-age"], "RCN": ["rcn-toilet-training"], "1177": ["se-1177-pottan"], "KH": ["kidshealth-toilet-training"]}},
  {"id": "H2", "section": "help", "text": "If your child has been dry for a while and starts wetting again, ask a doctor or nurse for advice: there can be a physical cause, such as an infection.", "says": {"HSE": ["hse-toilet-training-how"], "AAP": ["aap-toilet-regression"], "CPS": ["cps-toilet-learning"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-bedwetting"], "NHS": ["nhs-bedwetting"]}, "safety": true, "range": {"HNZ": "2 to 3 years", "KH": "no age given", "NHS": "no age given"}, "detail": {"HSE": "It may mean a bladder infection or constipation.", "AAP": "Have your child examined first, to be sure the cause is not physical, such as an infection.", "CPS": "If your child was using the toilet well for 6 months or more and seems to be slipping back.", "HNZ": "If wetting at night again persists, or you have concerns about it.", "KH": "After at least 6 months of dry nights. Causes can include a urinary tract infection.", "NHS": "After being dry for more than 6 months. Causes can include diabetes or constipation."}, "note": "A change or stress can also cause it (see \"Accidents and setbacks\")."},
  {"id": "H3", "section": "help", "text": "Get advice if pooing seems to hurt, or you think your child is constipated.", "says": {"NHS": ["nhs-potty-training"], "CPS": ["cps-toilet-learning"], "1177": ["se-1177-pottan"]}, "safety": true},
  {"id": "H4", "section": "help", "text": "Talk to a doctor if your child has redness or a rash around the vagina, cloudy or foul-smelling wee, or suddenly needs to wee more often or more urgently.", "says": {"CPS": ["cps-toilet-learning"]}, "safety": true},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "when", theme: "toilet", title: "When to start", intro: "Most bodies' toilet training advice is for children from about 18 months. Of the bodies read, only Sweden's 1177 also covers younger children, and its advice to start early, even before a child walks, is meant for them." },
  { id: "prepare", theme: "toilet", title: "Getting ready" },
  { id: "doing", theme: "toilet", title: "Day to day" },
  { id: "night", theme: "toilet", title: "Naps and nights" },
  { id: "setbacks", theme: "toilet", title: "Accidents and setbacks" },
  { id: "help", theme: "help", title: "Toilet training" },
];

/** This topic, for the age page (themes.ts, and the 1–3 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "toilet", title: "Toilet training", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: [],
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [12, 36];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = {"from": 18, "to": 36, "words": "from about 18 months"};
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "W1": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "NL": [[24, 48]], "1177": [[0, 60]], "HNZ": [[20, 36]], "KH": [[18, 60]]},
  "W2": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]], "RCN": [[18, 48]], "NL": [[24, 48]], "HNZ": [[20, 36]]},
  "W3": {"HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "NL": [[24, 48]], "1177": [[0, 60]], "KH": [[18, 60]]},
  "W3b": {"HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "NL": [[24, 48]], "KH": [[18, 60]]},
  "W4": {"NHS": [[18, 48]], "HSE": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "NL": [[24, 48]], "1177": [[0, 60]], "HNZ": [[20, 36]], "KH": [[18, 60]]},
  "R11": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]]},
  "R1": {"HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]]},
  "R3": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]], "KH": [[18, 60]]},
  "R5": {"NHS": [[18, 48]], "CPS": [[18, 48]]},
  "R4a": {"AAP": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "KH": [[18, 60]]},
  "R4b": {"AAP": [[18, 48]], "CPS": [[18, 48]]},
  "R2": {"NHS": [[18, 48]], "HSE": [[18, 48]]},
  "R6": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]], "RCN": [[18, 48]], "NL": [[24, 48]], "1177": [[0, 60]], "KH": [[18, 60]]},
  "R8": {"NHS": [[18, 48]], "HSE": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "NL": [[24, 48]], "1177": [[0, 60]], "KH": [[18, 60]]},
  "R8b": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "1177": [[0, 60]], "KH": [[18, 60]]},
  "R10": {"HSE": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "KH": [[18, 60]]},
  "R9": {"NHS": [[18, 48]], "HSE": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "KH": [[18, 60]]},
  "R7": {"NHS": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "1177": [[0, 60]], "KH": [[18, 60]]},
  "D17": {"HSE": [[18, 48]], "RCN": [[18, 48]], "KH": [[18, 60]]},
  "D15": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "KH": [[18, 60]]},
  "D1": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "NL": [[24, 48]], "1177": [[0, 60]]},
  "D1p": {"HSE": [[18, 48]], "RCN": [[18, 48]], "1177": [[0, 60]]},
  "D2": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "1177": [[0, 60]], "BR": [[18, 24]], "KH": [[18, 60]]},
  "D3": {"HSE": [[18, 48]], "RCN": [[18, 48]], "1177": [[0, 60]], "BR": [[18, 24]]},
  "D22": {"AAP": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "NL": [[24, 48]], "1177": [[0, 60]], "BR": [[18, 24], [24, 36]]},
  "D4": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "NL": [[24, 48]]},
  "D5": {"NHS": [[18, 48]], "HSE": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "HNZ": [[24, 36]], "KH": [[18, 60]]},
  "D7": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]], "RCN": [[18, 48]], "KH": [[18, 60]]},
  "D7w": {"NHS": [[18, 48]], "RCN": [[18, 48]], "1177": [[0, 60]], "BR": [[18, 24]]},
  "D8": {"NHS": [[18, 48]], "NL": [[24, 48]], "1177": [[0, 60]]},
  "D9": {"NL": [[24, 48]], "1177": [[0, 60]]},
  "D11": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "1177": [[0, 60]]},
  "D10": {"HSE": [[18, 48]], "CPS": [[18, 48]]},
  "D12": {"HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]]},
  "D13b": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "1177": [[0, 60]], "HNZ": [[20, 36]]},
  "D13a": {"HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]]},
  "D13c": {"CPS": [[18, 48]], "RCN": [[18, 48]], "1177": [[0, 60]]},
  "D14": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]]},
  "D18": {"NHS": [[18, 48]], "HSE": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "KH": [[18, 60]]},
  "D19": {"CPS": [[18, 48]], "NL": [[24, 48]], "1177": [[0, 60]]},
  "D20": {"AAP": [[18, 48]], "RCN": [[18, 48]], "NL": [[24, 48]]},
  "D21": {"CPS": [[18, 48]], "RCN": [[18, 48]], "1177": [[0, 60]], "KH": [[18, 60]]},
  "D16": {"HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "NL": [[24, 48]], "KH": [[18, 60]]},
  "G1": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "NL": [[24, 48]], "1177": [[0, 60]], "HNZ": [[24, 36]], "KH": [[18, 60]]},
  "G2": {"NHS": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "1177": [[0, 60]]},
  "G3": {"HSE": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "NL": [[24, 48]], "1177": [[0, 60]], "HNZ": [[24, 36]]},
  "G4": {"NHS": [[18, 48]], "HSE": [[18, 48]], "RCN": [[18, 48]], "NL": [[24, 48]], "1177": [[0, 60]], "KH": [[18, 60]], "CPS": [null]},
  "G5": {"HSE": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "1177": [[0, 60]], "KH": [null], "NHS": [null]},
  "G8": {"HSE": [[18, 48]], "AAP": [[18, 48]], "RCN": [[18, 48]], "KH": [null], "CPS": [null]},
  "G6": {"HSE": [[18, 48]]},
  "D6a": {"NHS": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "NL": [[24, 48]], "1177": [[0, 60]], "KH": [[18, 60]]},
  "D6b": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "RCN": [[18, 48]], "NL": [[24, 48]], "1177": [[0, 60]], "HNZ": [[24, 36]], "KH": [[18, 60]]},
  "B1": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "NL": [[24, 48]], "1177": [[0, 60]], "HNZ": [[24, 36]], "KH": [[18, 60]]},
  "B3": {"HSE": [[18, 48]], "AAP": [[18, 48]], "HNZ": [[24, 36]], "KH": [[18, 60]]},
  "H1": {"NHS": [[18, 48]], "HSE": [[18, 48]], "AAP": [[18, 48]], "RCN": [[18, 48]], "1177": [[0, 60]], "KH": [[18, 60]]},
  "H2": {"HSE": [[18, 48]], "AAP": [[18, 48]], "CPS": [[18, 48]], "HNZ": [[24, 36]], "KH": [null], "NHS": [null]},
  "H3": {"NHS": [[18, 48]], "CPS": [[18, 48]], "1177": [[0, 60]]},
  "H4": {"CPS": [[18, 48]]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [
  {"point": "W2", "body": "BR", "why": "its page is for another age (1½ to 2 years)"},
  {"point": "D8", "body": "BR", "why": "its page is for another age (1½ to 2 years)"},
];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {
  "W2": {"BR": {"spans": [[18, 24]]}},
  "D8": {"BR": {"spans": [[18, 24]]}},
};
// Points whose agreement holds for only part of 1 to 3 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"D9": {"from": 24, "to": 36, "words": "agreed for 2-year-olds"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "nhs-potty-training", body: "NHS", flag: "no date shown" },
  { ref: "aap-toilet-stages", body: "AAP", flag: "last updated 2 Nov. 2009: older than 10 years" },
  { ref: "aap-toilet-emotional", body: "AAP", flag: "last updated 2 Nov. 2009: older than 10 years" },
  { ref: "nji-peuter-zindelijk-worden", body: "NL", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed 5 and
// 6 Dec 2026; ledger: project file parenting/1-3y/owner-copies-1-3y.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
