// The tool's data: each body's own age for each milestone, in its own row, with what that age means.
// Every row was read from the owner's copy of the body's page (references.json) and is logged in VERIFICATION.md.
// Rows are never averaged or merged. "what" is this site's paraphrase; a body's own short label is in double quotes.
// Ages are in months. range = a range the body gives; points = single ages; ticks = WHO's 50th and 90th percentiles;
// seekAt = the ages in a "seek advice if not by" line. A row with none of these has no single age to draw.

export type Kind = "bounds" | "p90" | "list" | "avg" | "most" | "typ" | "all" | "check" | "normal" | "should" | "share" | "until" | "seekonly" | "undef";

export const KINDS: Record<Kind, { label: string; meaning: string }> = {
  bounds: { label: "WHO bounds", meaning: "The ages WHO prints as the earliest and latest bounds for the skill among the children it studied. They equal the 1st and 99th percentiles in its second table." },
  p90: { label: "90% age", meaning: "The age when 90% of Singapore children have achieved the skill." },
  list: { label: "Checklist age", meaning: "The check-up age at which CDC lists the skill, chosen so that about 75% or more of children would be expected to show it by then. Lists exist only for 2, 4, 6, 9, 12, 15 and 18 months, then 2 years, so the age can be later than when most children do it." },
  avg: { label: "Average", meaning: "The body's own word for its ages." },
  most: { label: "Most can at this age", meaning: "What the body says most children can do at the stated age. No share is given." },
  typ: { label: "Typical", meaning: "An age or range given in prose, or what the body says many children do." },
  all: { label: "All by", meaning: "An age by which the body says all normally developing children do it." },
  check: { label: "Check age", meaning: "An age, or an age window such as 9 to 12 months, at which the body's book asks whether the child does this: Health New Zealand's book asks the parents, and the French child health record has the doctor answer at a check-up. Neither says what share of children do it." },
  normal: { label: "Normal range", meaning: "The ages between which the body says it is normal for something to happen. Used only on the puberty page." },
  should: { label: "Should be able", meaning: "Used only on the school-age page." },
  share: { label: "Share still wetting", meaning: "Used only on the school-age page." },
  until: { label: "Not before", meaning: "Not used on this page." },
  seekonly: { label: "Seek-advice age only", meaning: "Not used on this page." },
  undef: { label: "Not defined", meaning: "The page does not say what its ages mean, and shows no date or source." },
};

export interface Row {
  body: string; age: string; kind: Kind; what: string; refs: string[];
  range?: [number, number]; points?: number[]; ticks?: number[];
  seek?: string; seekAt?: number[];
  /** The sources of the seek-advice line, where the row also cites others. */
  seekRefs?: string[];
  /** A seek-advice line the body gives once for its whole list or table (GENERAL); shown once per page, not on the row. */
  general?: GeneralId;
  /** Why a row with an age has no marks on the scale, for example an age given in weeks. */
  undrawn?: string;
  /** An age the body gives in weeks, as printed. Drawn at weeks / (52/12) months and used to place the row in a By age band; the text keeps the weeks. */
  weeks?: [number, number];
}
export type Area = "movement" | "speech" | "social" | "hands" | "thinking" | "senses" | "body";
export const AREAS: Record<Area, { title: string; blurb: string }> = {
  movement: { title: "Movement", blurb: "Holding the head up, rolling over, sitting, crawling, standing and walking." },
  speech: { title: "Speech and language", blurb: "Babbling, responding to their name, waving, pointing, first words, following simple instructions and joining two words." },
  social: { title: "Social", blurb: "Smiling back, and wariness of strangers." },
  hands: { title: "Hand skills", blurb: "Passing things from hand to hand, the pincer grasp and scribbling." },
  thinking: { title: "Thinking", blurb: "Looking for a hidden toy." },
  senses: { title: "Seeing and hearing", blurb: "Following with the eyes, and reacting to sounds." },
  body: { title: "Body changes", blurb: "The first tooth." },
};
export interface Section { id: string; area: Area; short: string; title: string; intro: string; rows: Row[]; none: string; noneRefs?: string[] }

/** The scale drawn beside each row runs from birth to this age. */
export const MAX_MONTHS = 24;

// Seek-advice lines a body gives once for its whole list or table, not for one skill. Each page shows them once, in a box
// near the top (components/GeneralSeek.astro); rows carry only a key to them. Owner's decision, 7 Dec 2026.
export type GeneralId = "cdc" | "hpb" | "cps" | "hse" | "nz-check" | "nz-table";
export const GENERAL: Record<GeneralId, { body: string; text: string; /** Only references whose id starts like this hold the line. */ from?: string }> = {
  cdc: { body: "CDC (USA)", text: "For every item on its lists: talk with the doctor if the child is not meeting one or more milestones, has lost skills they once had, or you have other concerns." },
  hpb: { body: "Health Promotion Board (Singapore)", text: "For every item on its lists: discuss with the doctor any milestone the child has not achieved." },
  cps: { body: "Canadian Paediatric Society", text: "For the whole table: speak with the doctor about any concern, or if the child seems behind in more than one area." },
  hse: { body: "HSE (Ireland)", text: "For the whole page: contact the GP or public health nurse if you are concerned about the child's development, or if the child loses skills they had before.", from: "hse-milestones" },
  "nz-check": { body: "Health New Zealand", text: "For each check: talk to the Well Child Tamariki Ora provider or doctor if you think the child is not seeing or hearing well." },
  "nz-table": { body: "Health New Zealand", text: "For each skill in its speech and language table: ask the Well Child Tamariki Ora nurse or doctor for a review if the child has not achieved it by the age shown." },
};
/** The general lines used by these rows, in order of first use, each with the references of the rows that use it. */
export function generalLines(rows: Row[]): { id: GeneralId; body: string; text: string; refs: string[] }[] {
  const out = new Map<GeneralId, Set<string>>();
  for (const r of rows) if (r.general) { if (!out.has(r.general)) out.set(r.general, new Set()); r.refs.filter((x) => x.startsWith(GENERAL[r.general!].from ?? "")).forEach((x) => out.get(r.general!)!.add(x)); }
  return [...out].map(([id, refs]) => ({ id, body: GENERAL[id].body, text: GENERAL[id].text, refs: [...refs] }));
}
const HPB_12 = "Tell the doctor if the child does not babble, point or use gestures by 12 months.";
const HPB_12_18 = "Tell the doctor if the child does not babble, point or use gestures by 12 months, or does not speak a single word by 18 months.";

export const SECTIONS: Section[] = [
  {
    id: "head", area: "movement", short: "Holding the head up", title: "Holding the head up",
    intro: "Holding the head steady when the baby is held upright or sitting. Lifting the head while lying on the tummy is a separate step; some rows mention it, and its ages are not drawn.",
    rows: [
      { body: "Health Promotion Board (Singapore)", age: "5 months", kind: "p90", what: "In a sitting position, holds the head upright steadily without bobbing (\"Sits, head steady\"). On the tummy, lifts the head to about 45 degrees by 3 months. Its question at the 3 or 4 month visit comes before this item's 90% age.", refs: ["hpb-health-booklet"], points: [5], seek: "Tell the doctor if, at the visit at 3 or 4 months, the child cannot keep their head upright when held in a sitting position.", general: "hpb", seekAt: [3, 4] },
      { body: "CDC (USA)", age: "4 months", kind: "list", what: "Holds head steady without support when you are holding them. At the 2 month check-up it lists holding the head up when on the tummy.", refs: ["cdc-milestone-checklists"], points: [4], general: "cdc" },
      { body: "HSE (Ireland)", age: "2, 3, 4 and 5 months", kind: "avg", what: "2 months: keeps their head upright if they are being held. 3 months: has good control of their head when seated. 4 months: can hold their head steady in line with their body. 5 months: lifts their head when sitting.", refs: ["hse-milestones-0-6m"], general: "hse", points: [2, 3, 4, 5], seek: "Contact the GP or public health nurse if the baby cannot lift their head for short periods at 2 months, cannot hold their head up at 3 months, cannot hold their head steady at 4 months, or does not hold their head or shoulders up with control at 6 months, on their tummy or sitting with support.", seekAt: [2, 3, 4, 6] },
      { body: "Canadian Paediatric Society", age: "End of 3 months", kind: "most", what: "Control head and neck movement when sitting. It also lists raising the head and chest when lying on the stomach.", refs: ["cps-childs-development"], points: [3], general: "cps" },
      { body: "BIÖG (Germany)", age: "3 months", kind: "typ", what: "Can now hold the head upright by itself, when lying on the tummy or held on a lap. It says its ages are only rough guides.", refs: ["bioeg-infografik-motorik"], points: [3] },
      { body: "1177 (Sweden)", age: "2 to 4 months", kind: "typ", what: "Commonly holds the head a little more steadily. Before this it takes about a month until a baby can balance the head for a short while, so the head needs an adult's hand.", refs: ["se-1177-utveckling-0-6m"], range: [2, 4] },
      { body: "Danish Health Authority", age: "4 to 5 months", kind: "typ", what: "Can hold the head securely, and it follows without trouble when you pull the baby up to sit. At 2 to 3 months the baby gradually gets better at holding it.", refs: ["sst-sunde-boern-2019"], range: [4, 5] },
      { body: "French child health record (Ministry of Health)", age: "3, 4 and 5 months", kind: "check", what: "The doctor's check-ups at 3 and 4 months ask whether the baby, held sitting, keeps the head upright; the one at 5 months asks whether the head is steady without wobbling (asked again at 8 months, not drawn). If some of the 5 month answers are no, the doctor is told to see the baby again at 6 months. The record tells parents that at 3 months a baby begins to hold up the head.", refs: ["fr-carnet-de-sante-2025"], points: [3, 4, 5] },
    ],
    none: "No age for holding the head steady when upright: the American Academy of Pediatrics' page on movement at 4 to 7 months, which describes lifting the head without an age of its own. Not comparable: Uruguay's booklet and Health New Zealand's book mention holding the head up as a sign that a baby is ready for solid food, around 6 months; Uruguay's also says that from birth to 3 months a baby needs the head supported when lifted. Santé publique France quotes the French child health record, which has its own row. No mention found: NHS Best Start in Life's page on how babies move, UNICEF's 6 month page. Not looked at for this: the Netherlands Youth Institute; UNICEF's pages for younger babies, which are not saved.", noneRefs: ["aap-movement-4-7m", "ucc-hola-bebe", "healthnz-he7012", "spf-etapes"],
  },
  {
    id: "rolling", area: "movement", short: "Rolling over", title: "Rolling over",
    intro: "Rolling from the tummy to the back, or from the back to the tummy. Bodies differ on which comes first, and some give an age for only one of them; each row says which.",
    rows: [
      { body: "Health Promotion Board (Singapore)", age: "5 months", kind: "p90", what: "Rolls over from stomach to back or from back to stomach (\"Rolls over\").", refs: ["hpb-health-booklet"], points: [5], general: "hpb" },
      { body: "CDC (USA)", age: "6 months", kind: "list", what: "\"Rolls from tummy to back\". It has no item for rolling the other way.", refs: ["cdc-milestone-checklists", "cdc-checklists-key-points"], points: [6], general: "cdc" },
      { body: "HSE (Ireland)", age: "4 months; 6 months", kind: "avg", what: "4 months: may roll from front to back. 6 months: will roll from back to front.", refs: ["hse-milestones-0-6m", "hse-milestones-7-12m"], general: "hse", points: [4, 6], seek: "Contact the GP or public health nurse if the baby is not rolling at 9 months.", seekRefs: ["hse-milestones-7-12m"], seekAt: [9] },
      { body: "American Academy of Pediatrics", age: "By the end of 4 to 7 months", kind: "typ", what: "By the end of this period the baby will probably be able to roll in both directions; it says the timing varies. Most roll from stomach to back first, and the reverse is normal.", refs: ["aap-movement-4-7m"], range: [4, 7] },
      { body: "Canadian Paediatric Society", age: "End of 3 months; end of 8 months", kind: "most", what: "3 months: roll from front to back. 8 months: roll both ways.", refs: ["cps-childs-development"], points: [3, 8], general: "cps" },
      { body: "BIÖG (Germany)", age: "3 to 7 months", kind: "typ", what: "Starts to turn over by itself: first to the side, then from back to tummy and the reverse. It says many children roll very early and others only towards the end of the first year.", refs: ["bioeg-infografik-motorik", "bioeg-bewegungsentwicklung"], range: [3, 7] },
      { body: "1177 (Sweden)", age: "4 to 6 months (practising)", kind: "typ", what: "At this age some children begin to practise moving around, for example by rolling from tummy to back or the reverse.", refs: ["se-1177-utveckling-0-6m"], range: [4, 6] },
      { body: "Danish Health Authority", age: "4 to 5 months (practising); 6 to 8 months", kind: "typ", what: "4 to 5 months: practises rolling from back to tummy or the reverse; which comes first varies. 6 to 8 months: turns from back to tummy and back again.", refs: ["sst-sunde-boern-2019"], range: [4, 8] },
      { body: "UNICEF", age: "6 months", kind: "undef", what: "Rolling over in both directions.", refs: ["unicef-milestones-6m"], points: [6] },
      { body: "Health New Zealand", age: "5 or 6 months", kind: "typ", what: "May begin to roll from back to front. It says this in its advice on safe sleep, not in a list of milestones.", refs: ["healthnz-he7012"], range: [5, 6] },
      { body: "Uruguay (¡Hola, bebé!)", age: "4 to 7 months", kind: "typ", what: "In this age band the baby likes to roll, turning onto the back and then onto the tummy.", refs: ["ucc-hola-bebe"], range: [4, 7] },
    ],
    none: "No age: the Netherlands Youth Institute says babies usually roll from tummy to back first and from back to tummy later. No mention found: NHS Best Start in Life's page on how babies move; Santé publique France.", noneRefs: ["nji-baby-motoriek", "nhs-baby-moves", "spf-etapes"],
  },
  {
    id: "sitting", area: "movement", short: "Sitting", title: "Sitting without support",
    intro: "Bodies mean slightly different things: staying seated when placed upright, with or without the hands for balance. Getting into a sitting position unaided is a later skill and is not shown here.",
    rows: [
      { body: "World Health Organization", age: "3.8 to 9.2 months", kind: "bounds", what: "\"Sitting without support\". WHO's 50th percentile is 5.9 months and its 90th is 7.5.", refs: ["who-motor-windows-table", "who-motor-percentiles-table"], range: [3.8, 9.2], ticks: [5.9, 7.5] },
      { body: "Health Promotion Board (Singapore)", age: "7.5 months", kind: "p90", what: "Sits alone for more than 5 seconds without props; hands may rest on the legs or the floor.", refs: ["hpb-health-booklet"], points: [7.5], general: "hpb" },
      { body: "CDC (USA)", age: "9 months", kind: "list", what: "\"Sits without support\". CDC has no list between 6 and 9 months.", refs: ["cdc-milestone-checklists", "cdc-checklists-key-points"], points: [9], general: "cdc" },
      { body: "HSE (Ireland)", age: "7 months", kind: "avg", what: "May be able to sit without support.", refs: ["hse-milestones-7-12m"], general: "hse", points: [7], seek: "Contact the GP or public health nurse if the baby is not sitting independently at 8 months.", seekAt: [8] },
      { body: "American Academy of Pediatrics", age: "6 to 8 months", kind: "typ", what: "Stays sitting without leaning on the arms when placed upright.", refs: ["aap-movement-4-7m", "aap-movement-8-12m"], range: [6, 8], seek: "Tell the paediatrician if the baby is not sitting unaided by 9 months.", seekAt: [9] },
      { body: "Canadian Paediatric Society", age: "End of 8 months", kind: "most", what: "Sit on their own.", refs: ["cps-childs-development"], points: [8], general: "cps" },
      { body: "BIÖG (Germany)", age: "10 months", kind: "all", what: "Sits freely, with both hands free for play.", refs: ["bioeg-bewegungsentwicklung", "bioeg-infografik-motorik"], points: [10] },
      { body: "1177 (Sweden)", age: "6 to 8 months", kind: "typ", what: "Many children can sit for a while without support.", refs: ["se-1177-utveckling-6-12m"], range: [6, 8] },
      { body: "Danish Health Authority", age: "6 to 8 months", kind: "typ", what: "Practising sitting unaided, only briefly at first.", refs: ["sst-sunde-boern-2019"], range: [6, 8] },
      { body: "Santé publique France", age: "8 months", kind: "avg", what: "Sits well. An example it quotes from the French child health record of what babies on average can begin to do.", refs: ["spf-etapes"], points: [8] },
      { body: "UNICEF", age: "6 months (starting); 9 months", kind: "undef", what: "Starting to sit without support at 6 months; sits without support at 9 months.", refs: ["unicef-milestones-6m", "unicef-milestones-9m"], points: [6, 9] },
      { body: "Uruguay (¡Hola, bebé!)", age: "4 to 7 months", kind: "typ", what: "In this age band the baby begins to stay sitting, unstable at first and perhaps using the hands.", refs: ["ucc-hola-bebe"], range: [4, 7] },
    ],
    none: "No comparable age: the Netherlands Youth Institute says that around 1 year many babies sit fairly well by themselves, in wording that may mean getting into a sitting position unaided. No age found: NHS Best Start in Life; Health New Zealand's Well Child book.", noneRefs: ["nji-baby-motoriek"],
  },
  {
    id: "crawling", area: "movement", short: "Crawling", title: "Crawling and getting around",
    intro: "Seven of the bodies read say some children never crawl, or get around in another way such as bottom shuffling. The checklists of CDC and Singapore have no crawling item.",
    rows: [
      { body: "World Health Organization", age: "5.2 to 13.5 months", kind: "bounds", what: "\"Hands-and-knees crawling\" only. WHO's 50th percentile is 8.3 months and its 90th is 10.5. Its tables do not say whether children who never crawled are counted.", refs: ["who-motor-windows-table", "who-motor-percentiles-table"], range: [5.2, 13.5], ticks: [8.3, 10.5] },
      { body: "HSE (Ireland)", age: "9 months", kind: "avg", what: "May crawl on hands and knees.", refs: ["hse-milestones-7-12m"], general: "hse", points: [9], seek: "Contact the GP or public health nurse if the baby has not started to move around at 9 months (bottom shuffling counts), or has no form of independent mobility at 12 months.", seekAt: [9, 12] },
      { body: "American Academy of Pediatrics", age: "7 to 10 months", kind: "typ", what: "Crawling is usually mastered in this range. A few children never crawl, which it says is no cause for concern if both sides of the body are used equally.", refs: ["aap-movement-8-12m"], range: [7, 10] },
      { body: "NHS Best Start in Life (England)", age: "Around 7 to 10 months", kind: "typ", what: "Will probably start crawling; not all babies crawl, some bottom shuffle.", refs: ["nhs-baby-moves"], range: [7, 10], seek: "If you are worried that the baby is not showing any signs of moving by 12 months, ask the health visitor.", seekAt: [12] },
      { body: "BIÖG (Germany)", age: "7 to 10 months", kind: "typ", what: "Starts to move around independently, each child in its own way. Some children leave these stages out.", refs: ["bioeg-infografik-motorik", "bioeg-bewegungsentwicklung"], range: [7, 10] },
      { body: "1177 (Sweden)", age: "From 6 to 8 months", kind: "typ", what: "Most try to get on hands and knees and in time learn to crawl; some do not crawl at all.", refs: ["se-1177-utveckling-6-12m"], range: [6, 8] },
      { body: "Danish Health Authority", age: "9 to 12 months", kind: "typ", what: "Gets up on all fours and may begin to crawl: some at 9 months, others a little later. Some skip crawling.", refs: ["sst-sunde-boern-2019"], range: [9, 12] },
      { body: "Netherlands Youth Institute (NJi)", age: "About 6 months", kind: "typ", what: "Around this time many babies begin to crawl, often on the tummy first. Some shuffle sitting; some skip it.", refs: ["nji-baby-motoriek"], points: [6] },
      { body: "UNICEF", age: "9 months (starting)", kind: "undef", what: "Starting to crawl.", refs: ["unicef-milestones-9m"], points: [9] },
      { body: "Canadian Paediatric Society", age: "Listed at 12 to 14 months", kind: "most", what: "Crawl on hands and knees, or scoot on their bottom. This is an age at which most can, not when crawling starts.", refs: ["cps-childs-development"], range: [12, 14], general: "cps" },
      { body: "Uruguay (¡Hola, bebé!)", age: "8 to 12 months", kind: "typ", what: "In this age band the baby begins to crawl; some babies do not crawl, which it calls normal.", refs: ["ucc-hola-bebe"], range: [8, 12] },
    ],
    none: "No age found: Santé publique France; Health New Zealand's Well Child book.",
  },
  {
    id: "standing", area: "movement", short: "Standing", title: "Standing alone",
    intro: "Standing alone, without holding on. Pulling up to stand and standing while holding on come earlier and are not shown here.",
    rows: [
      { body: "World Health Organization", age: "6.9 to 16.9 months", kind: "bounds", what: "\"Standing alone\". WHO's 50th percentile is 10.8 months, its 75th 12.0 and its 90th 13.4.", refs: ["who-motor-windows-table", "who-motor-percentiles-table"], range: [6.9, 16.9], ticks: [10.8, 13.4] },
      { body: "Health Promotion Board (Singapore)", age: "14.5 months", kind: "p90", what: "Stands alone for 10 seconds or more without holding on.", refs: ["hpb-health-booklet"], points: [14.5], general: "hpb" },
      { body: "HSE (Ireland)", age: "11 months", kind: "avg", what: "May stand alone.", refs: ["hse-milestones-7-12m", "hse-milestones-1-2y"], general: "hse", points: [11], seek: "Contact the GP or public health nurse if the toddler is not standing independently at 16 months.", seekRefs: ["hse-milestones-1-2y"], seekAt: [16] },
      { body: "Canadian Paediatric Society", age: "12 to 14 months", kind: "most", what: "Stand briefly without support.", refs: ["cps-childs-development"], range: [12, 14], general: "cps" },
      { body: "1177 (Sweden)", age: "10 to 12 months", kind: "typ", what: "Children usually have fairly good balance and can stand a short while without support.", refs: ["se-1177-utveckling-6-12m"], range: [10, 12] },
      { body: "Danish Health Authority", age: "9 to 12 months", kind: "typ", what: "Practises standing without support.", refs: ["sst-sunde-boern-2019"], range: [9, 12] },
    ],
    none: "No item for standing alone: CDC's checklists (they list pulling up to stand at 12 months). No age found for standing alone: American Academy of Pediatrics, NHS, Netherlands Youth Institute, Santé publique France, BIÖG, Uruguay, Health New Zealand. UNICEF's 1 year page says a 1-year-old may be able to stand on their own, without listing it as a milestone.",
  },
  {
    id: "walking", area: "movement", short: "Walking", title: "Walking alone",
    intro: "The skill differs from body to body: first steps, a few steps, walking without holding on, walking well. Each row says which. The American Academy of Pediatrics says most children go from first steps to confident walking within days; the Netherlands Youth Institute says walking stays wobbly for the first weeks.",
    rows: [
      { body: "World Health Organization", age: "8.2 to 17.6 months", kind: "bounds", what: "\"Walking alone\". WHO's 50th percentile is 12.0 months and its 90th is 14.4.", refs: ["who-motor-windows-table", "who-motor-percentiles-table"], range: [8.2, 17.6], ticks: [12.0, 14.4] },
      { body: "CDC (USA)", age: "15 months; 18 months", kind: "list", what: "15 months: takes a few steps on their own. 18 months: walks without holding on to anyone or anything.", refs: ["cdc-milestone-checklists", "cdc-checklists-key-points"], points: [15, 18], general: "cdc" },
      { body: "Health Promotion Board (Singapore)", age: "16 months", kind: "p90", what: "Walks well with good balance and rarely falls. It has no item for first steps.", refs: ["hpb-health-booklet"], points: [16], general: "hpb" },
      { body: "HSE (Ireland)", age: "12 months; 14 months", kind: "avg", what: "12 months: may take first steps without help. 14 months: will start to walk independently.", refs: ["hse-milestones-7-12m", "hse-milestones-1-2y"], general: "hse", points: [12, 14], seek: "Contact the GP or public health nurse if the toddler is not walking independently at 20 months, or cannot walk steadily at 24 months.", seekRefs: ["hse-milestones-1-2y"], seekAt: [20, 24] },
      { body: "American Academy of Pediatrics", age: "Around the first birthday", kind: "typ", what: "Many babies take their first steps then; it says walking earlier or later is normal.", refs: ["aap-movement-8-12m"], points: [12] },
      { body: "Canadian Paediatric Society", age: "12 to 14 months; 18 months", kind: "most", what: "12 to 14 months: walks holding a hand and may take 2 or 3 steps alone. 18 months: walks without help.", refs: ["cps-childs-development"], range: [12, 14], points: [18], general: "cps" },
      { body: "BIÖG (Germany)", age: "9 to 18 months; all by 20 months", kind: "all", what: "Some children begin to walk freely at 9 months, others not until 18. It says all normally developing children walk freely and safely by 20 months.", refs: ["bioeg-bewegungsentwicklung", "bioeg-infografik-motorik"], range: [9, 18], points: [20] },
      { body: "Netherlands Youth Institute (NJi)", age: "Around 18 months", kind: "typ", what: "Most children walk without holding on around this age, after walking holding a hand between 8 and 15 months.", refs: ["nji-baby-motoriek"], points: [18] },
      { body: "Santé publique France", age: "16 to 18 months", kind: "avg", what: "Begins to walk alone. An example it quotes from the French child health record of what babies on average can begin to do.", refs: ["spf-etapes"], range: [16, 18] },
      { body: "UNICEF", age: "1 year; 18 months", kind: "undef", what: "1 year: can take a few steps without support. 18 months: can walk alone.", refs: ["unicef-milestones-1y", "unicef-milestones-18m"], points: [12, 18] },
      { body: "1177 (Sweden)", age: "No single age", kind: "typ", what: "Some children begin to walk without help before 1 year; most others take a few more months. It says the age of first steps varies a great deal.", refs: ["se-1177-utveckling-6-12m", "se-1177-utveckling-1-2y"] },
      { body: "Danish Health Authority", age: "Soon after the first birthday", kind: "typ", what: "At 1 year the child can walk with support and soon begins to walk alone; it tells parents not to worry if it takes longer.", refs: ["sst-sunde-boern-2019"] },
      { body: "Uruguay (¡Hola, bebé!)", age: "8 to 12 months", kind: "typ", what: "In this age band some children have learned to walk; others are about to, or may need more time.", refs: ["ucc-hola-bebe"], range: [8, 12] },
    ],
    none: "No age found: NHS Best Start in Life; Health New Zealand's Well Child book.",
  },
  {
    id: "babbling", area: "speech", short: "Babbling", title: "Babbling with consonants",
    intro: "Syllables made of a consonant and a vowel, alone or in strings, such as \"ba\", \"da\" or \"mamama\", said without meaning. Cooing and vowel sounds come earlier and are not shown here.",
    rows: [
      { body: "Health Promotion Board (Singapore)", age: "10 months", kind: "p90", what: "\"Says single syllables\": sounds made of a consonant and a vowel, like \"ba\", \"da\", \"ga\", \"ma\".", refs: ["hpb-health-booklet"], points: [10], seek: HPB_12, general: "hpb", seekAt: [12] },
      { body: "CDC (USA)", age: "9 months", kind: "list", what: "Makes different sounds like \"mamamama\" and \"babababa\".", refs: ["cdc-milestone-checklists"], points: [9], general: "cdc" },
      { body: "HSE (Ireland)", age: "6 months; 8 months", kind: "avg", what: "6 months: makes babbling sounds such as \"baba\" and \"gagaga\". 8 months: may put babbling sounds together in a way that sounds like adult speech.", refs: ["hse-milestones-0-6m", "hse-milestones-7-12m"], general: "hse", points: [6, 8] },
      { body: "1177 (Sweden)", age: "4 to 6 months; 6 to 8 months", kind: "typ", what: "4 to 6 months: commonly babbles a consonant and a vowel, such as \"ba\", \"ga\". 6 to 8 months: many begin to babble with consonants, such as \"ma-ma-ma\" or \"ba-ba-ba\".", refs: ["se-1177-utveckling-0-6m", "se-1177-utveckling-6-12m"], range: [4, 8] },
      { body: "Danish Health Authority", age: "9 to 12 months", kind: "typ", what: "Babbles in two syllables, \"da-da\", \"ma-ma\", \"ba-ba\", often in conversation with the parents.", refs: ["sst-sunde-boern-2019"], range: [9, 12] },
      { body: "Uruguay (¡Hola, bebé!)", age: "8 to 12 months", kind: "typ", what: "Says syllables such as \"ma\", \"ba\", \"pa\", \"da\". It calls 4 to 7 months \"the stage of babbling\", without naming consonants.", refs: ["ucc-hola-bebe"], range: [8, 12] },
      { body: "UNICEF", age: "6 months (starting)", kind: "undef", what: "Puts vowel sounds together and is starting to make some consonant sounds too.", refs: ["unicef-milestones-6m"], points: [6] },
    ],
    none: "Not comparable: Health New Zealand's book asks at 5 to 7 months whether the baby makes \"lots of different babbling sounds\", and at 9 to 12 months whether its babbling \"sounds like real speech\", without naming consonants. No babbling item read: Canadian Paediatric Society (its table says \"copy speech sounds\" at the end of 8 months), Santé publique France.", noneRefs: ["healthnz-he7012"],
  },
  {
    id: "name", area: "speech", short: "Their name", title: "Responding to their name",
    intro: "Turning, looking or making a sound when someone says the child's name. Some bodies list it under social development rather than language.",
    rows: [
      { body: "CDC (USA)", age: "9 months", kind: "list", what: "Looks when you call their name (listed under social and emotional milestones).", refs: ["cdc-milestone-checklists"], points: [9], general: "cdc" },
      { body: "HSE (Ireland)", age: "7 months; 12 months", kind: "avg", what: "7 months: may begin to recognise their name and respond with a look or noise. 12 months: may recognise and respond to their name more.", refs: ["hse-milestones-7-12m"], general: "hse", points: [7, 12] },
      { body: "Canadian Paediatric Society", age: "12 to 14 months", kind: "most", what: "Come when called (respond to name).", refs: ["cps-childs-development"], range: [12, 14], general: "cps" },
      { body: "1177 (Sweden)", age: "4 to 6 months; 6 to 8 months", kind: "typ", what: "4 to 6 months: many children react when they hear their name. 6 to 8 months: listed among what many begin to do.", refs: ["se-1177-utveckling-0-6m", "se-1177-utveckling-6-12m"], range: [4, 8] },
      { body: "UNICEF", age: "6 months", kind: "undef", what: "Will recognise and respond to their name.", refs: ["unicef-milestones-6m"], points: [6] },
      { body: "Health New Zealand", age: "9 to 12 months", kind: "check", what: "Its 9 to 12 months check asks whether the child responds to their own name.", refs: ["healthnz-he7012"], range: [9, 12], general: "nz-check" },
    ],
    none: "No age found: Singapore's checklists ask only whether the child responds to sounds such as their name being called, with no age. Uruguay's booklet tells parents to call the baby by name so it learns to respond, without an age for the skill.",
  },
  {
    id: "waving", area: "speech", short: "Waving", title: "Waving bye-bye",
    intro: "Waving to say goodbye, at first copied. Bodies put it under language, gestures or social development.",
    rows: [
      { body: "Health Promotion Board (Singapore)", age: "10.5 months", kind: "p90", what: "\"Waves bye-bye\" when you say bye-bye and wave, without their hands being touched.", refs: ["hpb-health-booklet"], points: [10.5], seek: HPB_12, general: "hpb", seekAt: [12] },
      { body: "CDC (USA)", age: "12 months", kind: "list", what: "Waves \"bye-bye\".", refs: ["cdc-milestone-checklists"], points: [12], general: "cdc" },
      { body: "HSE (Ireland)", age: "9 months; 10 months", kind: "avg", what: "9 months: copies actions such as a wave. 10 months: may use gestures such as clapping and waving.", refs: ["hse-milestones-7-12m"], general: "hse", points: [9, 10] },
      { body: "Santé publique France", age: "8 months; 11 months", kind: "avg", what: "8 months: begins to do \"les marionnettes\" (a hand-turning game) and to wave goodbye with the hand or arm. 11 months: likes to copy you (\"bravo\", \"au revoir\"). Examples it quotes from the French child health record of what babies on average can begin to do.", refs: ["spf-etapes"], points: [8, 11] },
      { body: "1177 (Sweden)", age: "10 to 12 months", kind: "typ", what: "Waves goodbye; listed among what many children commonly do at this age.", refs: ["se-1177-utveckling-6-12m"], range: [10, 12] },
      { body: "UNICEF", age: "1 year", kind: "undef", what: "Is using basic gestures like waving.", refs: ["unicef-milestones-1y"], points: [12] },
    ],
    none: "No single age: the Danish Health Authority mentions waving in its section on 1 to 2 years. Not comparable: Uruguay's booklet mentions copying gestures such as \"bye-bye\" as something parents can encourage at 8 to 12 months.",
  },
  {
    id: "pointing", area: "speech", short: "Pointing", title: "Pointing to ask or show",
    intro: "Pointing with a finger to ask for something or to show something. Pointing to a named picture or body part when asked is a later skill and is not shown here.",
    rows: [
      { body: "Health Promotion Board (Singapore)", age: "13.5 months", kind: "p90", what: "\"Indicates wants by gestures\": shows what they want without crying, by pointing, pulling, speech-like sounds or putting their arms up. Not pointing alone. Its \"by 12 months\" line comes before this item's 90% age.", refs: ["hpb-health-booklet"], points: [13.5], seek: HPB_12, general: "hpb", seekAt: [12] },
      { body: "CDC (USA)", age: "15 months; 18 months", kind: "list", what: "15 months: points to ask for something or to get help. 18 months: points to show you something interesting (listed under social and emotional milestones).", refs: ["cdc-milestone-checklists"], points: [15, 18], general: "cdc" },
      { body: "HSE (Ireland)", age: "11, 12 and 14 months", kind: "avg", what: "11 months: may ask for something by pointing. 12 months: may point at objects they want to show you. 14 months: will babble loudly and point to items at the same time.", refs: ["hse-milestones-7-12m", "hse-milestones-1-2y"], general: "hse", points: [11, 12, 14], seek: "Contact the GP or public health nurse if the toddler does not point to objects at 14 months.", seekRefs: ["hse-milestones-1-2y"], seekAt: [14] },
      { body: "1177 (Sweden)", age: "8 to 16 months", kind: "typ", what: "Some children point as early as 8 months, others not until 16 months. At 10 to 12 months many can begin to point at simple objects.", refs: ["se-1177-utveckling-6-12m"], range: [8, 16] },
      { body: "Santé publique France", age: "23 to 24 months", kind: "avg", what: "Uses the index finger to point at someone or something. An example it quotes from the French child health record. Later than the other bodies' ages for pointing, but the record's own check-up at 16 to 18 months already asks whether the child points at what interests them to get an adult's attention; that age is not drawn.", refs: ["spf-etapes", "fr-carnet-de-sante-2025"], range: [23, 24] },
      { body: "Health New Zealand", age: "18 months", kind: "most", what: "Its speech and language table marks \"points at an object to share interest with another person\" at 18 months as a skill most children achieve by that age. Its 15 to 18 months check also asks whether the child points to interesting things, such as birds (under vision).", refs: ["healthnz-he7012"], points: [18], general: "nz-table" },
      { body: "UNICEF", age: "9 months; 18 months", kind: "undef", what: "9 months: pointing at things with their fingers. 18 months: points to show what they want, and to get attention.", refs: ["unicef-milestones-9m", "unicef-milestones-18m"], points: [9, 18] },
    ],
    none: "Not comparable: Uruguay's booklet says that at 8 to 12 months the baby shows what it likes with its gaze and gestures. A different skill: the Canadian Paediatric Society lists pointing to a named body part, and to familiar objects when asked, at 18 months.",
  },
  {
    id: "words", area: "speech", short: "First words", title: "First words",
    intro: "Words used with meaning. Bodies differ on whether \"mama\" and \"dada\" count, and several give a number of words at a later age; each row says which. Several say the age of first words varies a great deal.",
    rows: [
      { body: "Health Promotion Board (Singapore)", age: "14.5 months; 21 months", kind: "p90", what: "14.5 months: says \"Papa\" and \"Mama\" specifically. 21 months: says at least three words other than \"Papa\" and \"Mama\", each meaning the same thing every time.", refs: ["hpb-health-booklet"], points: [14.5, 21], seek: HPB_12_18, general: "hpb", seekAt: [18] },
      { body: "CDC (USA)", age: "12, 15 and 18 months", kind: "list", what: "12 months: calls a parent \"mama\" or \"dada\" or another special name. 15 months: tries to say one or two words besides \"mama\" or \"dada\". 18 months: tries to say three or more.", refs: ["cdc-milestone-checklists"], points: [12, 15, 18], general: "cdc" },
      { body: "HSE (Ireland)", age: "11 to 20 months", kind: "avg", what: "8 months: may say \"mama\" or \"dada\" without knowing what they mean. 11 months: may say their first word. 12 months: may use \"dada\" and \"mama\" in the right situations. 14 months: says 1 word at a time. 16 months: may have 5 to 10 words. 20 months: around 15 to 20 single words.", refs: ["hse-milestones-7-12m", "hse-milestones-1-2y"], general: "hse", points: [11, 12, 14, 16, 20], seek: "Contact the GP or public health nurse if the toddler does not say words that have meaning at 14 months, or cannot speak at least 6 words at 20 months.", seekRefs: ["hse-milestones-1-2y"], seekAt: [14, 20] },
      { body: "Canadian Paediatric Society", age: "12 to 14 months; 18 months", kind: "most", what: "12 to 14 months: say \"mama\" or \"dada\" with at least one other word with meaning. 18 months: say 20 or more words.", refs: ["cps-childs-development"], range: [12, 14], points: [18], general: "cps" },
      { body: "1177 (Sweden)", age: "Around 1 year; 10 to 17 months or later", kind: "typ", what: "For most children first words come around the first birthday; some say them at 10 months, others at 17 months or later. The bar's end is not an upper limit.", refs: ["se-1177-utveckling-6-12m", "se-1177-utveckling-1-2y"], range: [10, 17] },
      { body: "Danish Health Authority", age: "Around 1 year; about 15 months", kind: "typ", what: "Around 1 year: understands about 50 words and may be able to say a few. About 15 months: can understand about 100 words, though it may say only 10 to 20.", refs: ["sst-sunde-boern-2019"], points: [12, 15] },
      { body: "Santé publique France", age: "16 to 18 months", kind: "avg", what: "Begins to say words. An example it quotes from the French child health record.", refs: ["spf-etapes"], range: [16, 18] },
      { body: "Health New Zealand", age: "12 months; 18 months", kind: "most", what: "Its speech and language table marks these as skills most children achieve by the age shown. 12 months: has a few understandable words, such as \"Mama\" or \"Byebye\", which may not be completely clear yet. 18 months: has 3 definite words. Its 15 to 18 months check also asks whether the child says 2 or 3 words.", refs: ["healthnz-he7012"], points: [12, 18], general: "nz-table" },
      { body: "UNICEF", age: "1 year; 18 months", kind: "undef", what: "1 year: says basic words like \"mama\" and \"dada\". 18 months: can say several single words.", refs: ["unicef-milestones-1y", "unicef-milestones-18m"], points: [12, 18] },
    ],
    none: "No age found: Uruguay's booklet, whose pages on development end with 8 to 12 months.",
  },
  {
    id: "instructions", area: "speech", short: "Simple instructions", title: "Following simple instructions",
    intro: "Doing something simple when asked, such as giving you a toy or coming to you. Some bodies count it when you also use a gesture, such as holding out your hand; others want words alone. Each row says so where the body does.",
    rows: [
      { body: "CDC (USA)", age: "15 months; 18 months", kind: "list", what: "15 months: follows directions given with both a gesture and words, such as giving you a toy when you hold out your hand and ask for it. 18 months: follows one-step directions without any gestures.", refs: ["cdc-milestone-checklists"], points: [15, 18], general: "cdc" },
      { body: "HSE (Ireland)", age: "12 months; 24 months", kind: "avg", what: "12 months: may respond to some simple instructions such as \"come here\", but not every time. 24 months: will understand more words and short, simple instructions.", refs: ["hse-milestones-7-12m", "hse-milestones-1-2y"], general: "hse", points: [12, 24], seek: "Contact the GP or public health nurse if the toddler does not follow simple instructions at 24 months.", seekRefs: ["hse-milestones-1-2y"], seekAt: [24] },
      { body: "American Academy of Pediatrics", age: "By 2 years", kind: "typ", what: "\"Follows simple instructions\". This page is dated 2009.", refs: ["aap-milestones-2y"], points: [24], seek: "Tell the paediatrician if the child does not follow simple instructions by age 2 (24 months).", seekAt: [24] },
      { body: "Canadian Paediatric Society", age: "18 months", kind: "most", what: "Follow a simple instruction.", refs: ["cps-childs-development"], points: [18], general: "cps" },
      { body: "1177 (Sweden)", age: "10 to 12 months", kind: "typ", what: "Many children commonly follow simple requests, such as to fetch, pat or hug something, or to wave. Its section on 1 to 2 years lists fetching a thing when you ask; that is not drawn.", refs: ["se-1177-utveckling-6-12m", "se-1177-utveckling-1-2y"], range: [10, 12] },
      { body: "Health New Zealand", age: "15 to 18 months", kind: "check", what: "Its 15 to 18 months check asks whether the child understands things like \"come here\" (under hearing). Its speech and language table lists following simple, single-step instructions at 12 months and simple instructions at 18 months, without marking either as a skill most children achieve by then; those ages are not drawn.", refs: ["healthnz-he7012"], range: [15, 18], general: "nz-check" },
      { body: "French child health record (Ministry of Health)", age: "16 to 18 months", kind: "check", what: "The doctor's check-up at this age asks whether the child understands simple instructions, such as \"open your eyes\" or \"lift your leg\". If some answers are no, the doctor is told to see the child again once they have turned 18 months. The 3 year check-up asks about a simple spoken instruction without a gesture.", refs: ["fr-carnet-de-sante-2025"], range: [16, 18] },
      { body: "UNICEF", age: "1 year; 18 months; 2 years", kind: "undef", what: "1 year: responds to simple requests and can follow simple directions. 18 months: can follow one-step commands without gestures. 2 years: follows simple instructions, and can follow two-step ones.", refs: ["unicef-milestones-1y", "unicef-milestones-18m", "unicef-milestones-2y"], points: [12, 18, 24] },
    ],
    none: "No single age: the Danish Health Authority, in its section on 1 to 2 years, says the child can do simple things when asked. Not comparable: Santé publique France says that at 11 months a baby understands some simple sentences. No item on instructions in general: Singapore's checklists up to 22 months, which ask about clapping when asked (11 months) and pointing to parts of the body when asked (19 months). No age found: Uruguay's booklet.", noneRefs: ["sst-sunde-boern-2019", "spf-etapes", "hpb-health-booklet", "ucc-hola-bebe"],
  },
  {
    id: "two-words", area: "speech", short: "Two words", title: "Putting two words together",
    intro: "Short phrases of two words, such as \"more milk\".",
    rows: [
      { body: "CDC (USA)", age: "2 years", kind: "list", what: "Says at least two words together, like \"More milk.\"", refs: ["cdc-milestone-checklists"], points: [24], general: "cdc" },
      { body: "HSE (Ireland)", age: "20 months; 24 months", kind: "avg", what: "20 months: tries to put 2 words together, for example \"bye dada\". 24 months: says 2 or 3 word sentences.", refs: ["hse-milestones-1-2y"], general: "hse", points: [20, 24], seek: "Contact the GP or public health nurse if the toddler cannot speak or join words together at 24 months.", seekAt: [24] },
      { body: "Canadian Paediatric Society", age: "24 months", kind: "most", what: "Start to put 2 words together.", refs: ["cps-childs-development"], points: [24], general: "cps" },
      { body: "1177 (Sweden)", age: "Around 2 years", kind: "typ", what: "Joining two words is most common at about 2 years; some children do it towards the end of the second year.", refs: ["se-1177-utveckling-1-2y"], points: [24] },
      { body: "Danish Health Authority", age: "Around 2 years", kind: "typ", what: "Can say short sentences of 2 to 3 words.", refs: ["sst-sunde-boern-2019"], points: [24] },
      { body: "Health New Zealand", age: "2 years", kind: "most", what: "Its speech and language table marks \"uses 2-word sentences\", such as \"More juice\", at 2 years as a skill most children achieve by that age. Its 2½ year check asks whether the child says simple sentences with 2 or more words.", refs: ["healthnz-he7012"], points: [24], general: "nz-table" },
      { body: "Health Promotion Board (Singapore)", age: "27 months", kind: "p90", what: "Uses at least two words together to make a meaningful phrase about an action, like \"play ball\" or \"want drink\" (\"Combines 2 words\"). The 27 months is past the end of the scale, so it is not drawn; the diamond is the age in its seek-advice line.", refs: ["hpb-health-booklet"], seek: "Tell the doctor if the child does not use two-word phrases of their own, not echoed or copied, by 24 months. This comes before its own 90% age for joining two words, 27 months.", general: "hpb", seekAt: [24], undrawn: "past 24 months, not drawn" },
    ],
    none: "Shown on the 2 to 5 years page: UNICEF, two to four words at 2 years. Not drawn: the French child health record's check-up at 23 to 24 months asks whether the child joins two words. Santé publique France, quoting the record, says that at 16 to 18 months a child \"makes mini expressions\", which does not say how many words.", noneRefs: ["unicef-milestones-2y", "fr-carnet-de-sante-2025", "spf-etapes"],
  },

  {
    id: "smile", area: "social", short: "Smiling back", title: "Smiling back",
    intro: "Smiling in response to a person, often called the social smile. Newborns' reflex smiles come earlier and are not counted.",
    rows: [
      { body: "Health Promotion Board (Singapore)", age: "1 month", kind: "p90", what: "Smiles back when you talk and smile to the baby, without tickling or touching (\"Smiles spontaneously\").", refs: ["hpb-health-booklet"], points: [1], general: "hpb" },
      { body: "CDC (USA)", age: "2 months", kind: "list", what: "Smiles when you talk to or smile at them. At 4 months: smiles on their own to get your attention.", refs: ["cdc-milestone-checklists"], points: [2], general: "cdc" },
      { body: "HSE (Ireland)", age: "2 months", kind: "avg", what: "Will smile back at you when you smile at them.", refs: ["hse-milestones-0-6m"], general: "hse", points: [2], seek: "Contact the GP or public health nurse if the baby does not smile in response to others at 3 months.", seekAt: [3] },
      { body: "Canadian Paediatric Society", age: "End of 3 months", kind: "most", what: "Smile when you smile and on their own.", refs: ["cps-childs-development"], points: [3], general: "cps" },
      { body: "Santé publique France", age: "1 month", kind: "avg", what: "Smiles well (it does not say whether in response to a person). An example it quotes from the French child health record of what babies on average can begin to do.", refs: ["spf-etapes"], points: [1] },
      { body: "Uruguay (¡Hola, bebé!)", age: "3 months", kind: "typ", what: "By 3 months the baby smiles and enjoys being with people. It does not say whether in response to a person.", refs: ["ucc-hola-bebe"], points: [3] },
      { body: "1177 (Sweden)", age: "About 5 to 6 weeks", kind: "typ", what: "At about 5 to 6 weeks the baby can sometimes give you an answering smile when you smile at them.", refs: ["se-1177-utveckling-0-6m"], weeks: [5, 6] },
      { body: "Danish Health Authority", age: "Around 5 to 6 weeks", kind: "typ", what: "Most babies smile deliberately at around 5 to 6 weeks, some earlier, others later.", refs: ["sst-sunde-boern-2019"], weeks: [5, 6] },
      { body: "Health New Zealand", age: "6 weeks", kind: "most", what: "Its speech and language table marks \"makes eye contact and smiles in response to others\" at 6 weeks as a skill most children achieve by that age. Its 3 to 4 months check also asks whether the baby coos or smiles when you talk (under hearing).", refs: ["healthnz-he7012"], general: "nz-table", weeks: [6, 6] },
    ],
    none: "No row: UNICEF's 2 month page, which lists starting to smile at others.",
  },
  {
    id: "strangers", area: "social", short: "Strangers", title: "Wary of strangers",
    intro: "Being shy, wary or afraid with people the child does not know. Several bodies describe it as a normal phase that passes.",
    rows: [
      { body: "Health Promotion Board (Singapore)", age: "10 months", kind: "p90", what: "Seems to be shy or wary of strangers (\"Reacts to stranger\").", refs: ["hpb-health-booklet"], points: [10], general: "hpb" },
      { body: "CDC (USA)", age: "9 months", kind: "list", what: "Is shy, clingy or fearful around strangers.", refs: ["cdc-milestone-checklists"], points: [9], general: "cdc" },
      { body: "HSE (Ireland)", age: "7 months; 9 months", kind: "avg", what: "7 months: will be wary with people they do not know or have not seen for some time. 9 months: may be shy around strangers and less familiar people.", refs: ["hse-milestones-7-12m"], general: "hse", points: [7, 9] },
      { body: "Canadian Paediatric Society", age: "12 to 14 months", kind: "most", what: "Be shy or anxious with strangers.", refs: ["cps-childs-development"], range: [12, 14], general: "cps" },
      { body: "1177 (Sweden)", age: "8 to 10 months", kind: "typ", what: "Commonly a little shy or anxious near strangers. It says shyness and fear of the unfamiliar are common at some point in the second half of the first year, and usually pass.", refs: ["se-1177-utveckling-6-12m"], range: [8, 10] },
      { body: "Uruguay (¡Hola, bebé!)", age: "8 months", kind: "typ", what: "Separation anxiety appears at 8 months; it is when the baby begins to react to strangers.", refs: ["ucc-hola-bebe"], points: [8] },
      { body: "Danish Health Authority", age: "9 to 12 months", kind: "typ", what: "The child may suddenly become afraid of people it does not see every day. It calls this a natural part of development that passes again before long, and mentions fear of strangers again for 1 to 2 years.", refs: ["sst-sunde-boern-2019"], range: [9, 12] },
      { body: "UNICEF", age: "9 months; 1 year; 18 months", kind: "undef", what: "9 months: might be afraid of strangers. 1 year: is shy around strangers. 18 months: may be afraid of strangers but shows affection to familiar people.", refs: ["unicef-milestones-9m", "unicef-milestones-1y", "unicef-milestones-18m"], points: [9, 12, 18] },
    ],
    none: "Not comparable: Santé publique France says that at 5 months the baby notices people it does not know.",
  },
  {
    id: "hand-to-hand", area: "hands", short: "Hand to hand", title: "Passing things from hand to hand",
    intro: "Moving a toy or object from one hand to the other.",
    rows: [
      { body: "Health Promotion Board (Singapore)", age: "7.5 months", kind: "p90", what: "Passes something small, such as a cube, from one hand to the other.", refs: ["hpb-health-booklet"], points: [7.5], general: "hpb" },
      { body: "CDC (USA)", age: "9 months", kind: "list", what: "Moves things from one hand to the other hand.", refs: ["cdc-milestone-checklists"], points: [9], general: "cdc" },
      { body: "HSE (Ireland)", age: "6 months", kind: "avg", what: "Will be able to move things from 1 hand to the other.", refs: ["hse-milestones-0-6m"], general: "hse", points: [6], seek: "Contact the GP or public health nurse if the baby cannot move a toy from one hand to another at 9 months.", seekRefs: ["hse-milestones-7-12m"], seekAt: [9] },
      { body: "Canadian Paediatric Society", age: "End of 8 months", kind: "most", what: "Move an object from hand to hand.", refs: ["cps-childs-development"], points: [8], general: "cps" },
      { body: "1177 (Sweden)", age: "6 to 8 months", kind: "typ", what: "Many begin to hold things in both hands at once and move things between their hands.", refs: ["se-1177-utveckling-6-12m"], range: [6, 8] },
      { body: "Danish Health Authority", age: "6 to 8 months", kind: "typ", what: "The child moves things from one hand to the other, and puts things in its mouth.", refs: ["sst-sunde-boern-2019"], range: [6, 8] },
      { body: "Uruguay (¡Hola, bebé!)", age: "4 to 7 months", kind: "typ", what: "Enjoys soft objects: tries to reach them, passes them from hand to hand or bangs them.", refs: ["ucc-hola-bebe"], range: [4, 7] },
      { body: "UNICEF", age: "6 months; 9 months", kind: "undef", what: "6 months: passes things from one hand to the other. 9 months: moves things from one hand to the other.", refs: ["unicef-milestones-6m", "unicef-milestones-9m"], points: [6, 9] },
    ],
    none: "No age found: Santé publique France.",
  },
  {
    id: "pincer", area: "hands", short: "Pincer grasp", title: "Picking up small things with thumb and finger",
    intro: "The pincer grasp: picking up a small object between the thumb and the index finger. Some bodies give an earlier, rougher grasp first; each row says which.",
    rows: [
      { body: "Health Promotion Board (Singapore)", age: "10 months; 13.5 months", kind: "p90", what: "10 months: picks up a raisin with any part of the thumb and any one finger (\"Finger-thumb grasp\"). 13.5 months: picks up a small object using only the ends of the thumb and index finger (\"Pincer grasp\").", refs: ["hpb-health-booklet"], points: [10, 13.5], general: "hpb" },
      { body: "CDC (USA)", age: "12 months", kind: "list", what: "Picks things up between thumb and pointer finger, like small bits of food. At 9 months it lists raking food towards themselves with the fingers.", refs: ["cdc-milestone-checklists"], points: [12], general: "cdc" },
      { body: "HSE (Ireland)", age: "8, 9, 11 and 12 months", kind: "avg", what: "8 months: grasps a small object between the thumb and the side of the index finger. 9 months: uses the thumb and second finger. 11 months: may use index finger and thumb to pick up objects. 12 months: may do so with small objects.", refs: ["hse-milestones-7-12m"], general: "hse", points: [8, 9, 11, 12] },
      { body: "Canadian Paediatric Society", age: "12 to 14 months", kind: "most", what: "Finger-feed using thumb and forefinger (pincer grasp).", refs: ["cps-childs-development"], range: [12, 14], general: "cps" },
      { body: "1177 (Sweden)", age: "8 to 10 months; 1 year", kind: "typ", what: "8 to 10 months: the child can begin to use the thumb and index finger (the pincer grasp) and to pick up small things with the fingers. At 1 year the pincer grasp is fully developed.", refs: ["se-1177-utveckling-6-12m", "se-1177-utveckling-1-2y"], range: [8, 10], points: [12] },
      { body: "Danish Health Authority", age: "9 to 12 months", kind: "typ", what: "Practises the pincer grasp, taking hold of small things with thumb and index finger.", refs: ["sst-sunde-boern-2019"], range: [9, 12] },
      { body: "UNICEF", age: "9 months", kind: "undef", what: "Picks up small objects with their thumb and index finger.", refs: ["unicef-milestones-9m"], points: [9] },
      { body: "Health New Zealand", age: "15 to 18 months", kind: "check", what: "Its 15 to 18 months check asks whether the child picks up small objects with their finger and thumb (under vision).", refs: ["healthnz-he7012"], range: [15, 18], general: "nz-check" },
    ],
    none: "No age found: Santé publique France, Uruguay.",
  },
  {
    id: "scribble", area: "hands", short: "Scribbling", title: "Scribbling with a crayon or pencil",
    intro: "Making marks on paper with a crayon or pencil.",
    rows: [
      { body: "Health Promotion Board (Singapore)", age: "16 months", kind: "p90", what: "Makes purposeful marks on paper when given a pencil (\"Scribbles\").", refs: ["hpb-health-booklet"], points: [16], general: "hpb" },
      { body: "CDC (USA)", age: "18 months", kind: "list", what: "Scribbles.", refs: ["cdc-milestone-checklists"], points: [18], general: "cdc" },
      { body: "HSE (Ireland)", age: "20 months", kind: "avg", what: "Will scribble back and forth using a crayon.", refs: ["hse-milestones-1-2y"], general: "hse", points: [20] },
      { body: "Canadian Paediatric Society", age: "12 to 14 months", kind: "most", what: "Scribble with a crayon.", refs: ["cps-childs-development"], range: [12, 14], general: "cps" },
    ],
    none: "Not comparable: 1177 says that at 8 to 10 months many children smear paint on paper. No single age: the Danish Health Authority mentions small scribbled drawings in its section on 1 to 2 years, and 1177 says many children begin to draw lines in its section on 1 to 2 years.",
  },
  {
    id: "hidden", area: "thinking", short: "Hidden toy", title: "Looking for a hidden toy",
    intro: "Searching for something the child has seen being hidden, a sign that they know things still exist when out of sight. Finding a partly hidden object comes before finding one hidden from view; each row says which.",
    rows: [
      { body: "CDC (USA)", age: "12 months", kind: "list", what: "Looks for things they see you hide, like a toy under a blanket.", refs: ["cdc-milestone-checklists"], points: [12], general: "cdc" },
      { body: "HSE (Ireland)", age: "9, 11, 12 and 16 months", kind: "avg", what: "9 months: when you hide a toy under a blanket, will lift the blanket to find it. 11 months: will uncover a toy hidden beneath a blanket or cup. 12 months: will remove a lid to find toys. 16 months: will look for a toy that is hidden.", refs: ["hse-milestones-7-12m", "hse-milestones-1-2y"], general: "hse", points: [9, 11, 12, 16] },
      { body: "Canadian Paediatric Society", age: "End of 8 months", kind: "most", what: "Find an object that is partially hidden.", refs: ["cps-childs-development"], points: [8], general: "cps" },
      { body: "1177 (Sweden)", age: "4 to 6 months; 8 to 10 months", kind: "typ", what: "4 to 6 months: commonly finds objects that are partly hidden. 8 to 10 months: many children understand that something exists when it cannot be seen; if you hide a toy under a blanket, the child can remember and show where it is, perhaps by lifting the blanket. The bar shows 8 to 10 months only; the earlier, partly hidden step is not drawn.", refs: ["se-1177-utveckling-0-6m", "se-1177-utveckling-6-12m"], range: [8, 10] },
      { body: "UNICEF", age: "9 months; 1 year", kind: "undef", what: "9 months: likes to look for things you hide. 1 year: finds things that are hidden.", refs: ["unicef-milestones-9m", "unicef-milestones-1y"], points: [9, 12] },
    ],
    none: "Not comparable: Singapore's checklist has looking for a fallen object (7 months), not a hidden one. Uruguay suggests hiding games without giving an age for the skill.",
  },
  {
    id: "eyes-follow", area: "senses", short: "Following with the eyes", title: "Following with the eyes",
    intro: "Following a moving face or object with the eyes. Looking at a face or an object that keeps still is a separate step and is not counted here.",
    rows: [
      { body: "CDC (USA)", age: "2 months", kind: "list", what: "Watches you as you move.", refs: ["cdc-milestone-checklists"], points: [2], general: "cdc" },
      { body: "HSE (Ireland)", age: "1, 2 and 3 months", kind: "avg", what: "1 month: will fix on a bright object and follow it with their eyes. 2 months: follows an object moved past the middle of their body, or moved up or down. 3 months: follows an object moving in a circle.", refs: ["hse-milestones-0-6m"], general: "hse", points: [1, 2, 3], seek: "Contact the GP or public health nurse if the baby does not watch you and follow you with their eyes at 2 months, or does not fix their eyes on something and follow it at 4 months.", seekAt: [2, 4] },
      { body: "Canadian Paediatric Society", age: "End of 3 months; end of 8 months", kind: "most", what: "3 months: follow moving objects. 8 months: track a moving object.", refs: ["cps-childs-development"], points: [3, 8], general: "cps" },
      { body: "BIÖG (Germany)", age: "About 3 to 4 months", kind: "typ", what: "Can now also see things a little further away, and follow movements with the eyes.", refs: ["bioeg-sehen-0-12m"], range: [3, 4] },
      { body: "1177 (Sweden)", age: "0 to 2 months; 2 to 4 months", kind: "typ", what: "0 to 2 months: already in the first months most children can follow an object with a steadier gaze. 2 to 4 months: can follow something moving a couple of metres away.", refs: ["se-1177-utveckling-0-6m"], range: [0, 4] },
      { body: "French child health record (Ministry of Health)", age: "1, 3, 4 and 12 months", kind: "check", what: "The doctor's check-up at 1 month asks whether the baby follows with the eyes; those at 3 and 4 months ask whether the baby turns the head to follow an object; the one at 12 months asks whether the child follows a moving object with the eyes in all directions. The one at 2 months asks only whether the way the eyes follow is normal (not drawn).", refs: ["fr-carnet-de-sante-2025"], points: [1, 3, 4, 12] },
      { body: "UNICEF", age: "2 months (beginning); 4 months", kind: "undef", what: "2 months: beginning to track people and objects with their eyes. 4 months: tracks moving objects from side to side.", refs: ["unicef-milestones-2m", "unicef-milestones-4m"], points: [2, 4], seek: "Speak to your paediatrician if the baby does not track people and objects as they move at 2 months.", seekRefs: ["unicef-milestones-2m"], seekAt: [2] },
      { body: "Uruguay (¡Hola, bebé!)", age: "Birth to 3 months; 4 to 7 months", kind: "typ", what: "Birth to 3 months: at first sees an object straight ahead, and later can follow it with the eyes. 4 to 7 months: sees depth, colour and distance better, so follows objects with the eyes.", refs: ["ucc-hola-bebe"], range: [0, 7] },
    ],
    none: "Not looked at for this: the American Academy of Pediatrics, the Danish Health Authority, Health New Zealand, the Netherlands Youth Institute, the NHS and Santé publique France. Not added: Singapore's booklet, which has an item for it.",
  },
  {
    id: "sounds", area: "senses", short: "Reacting to sounds", title: "Reacting to sounds",
    intro: "Startling at a loud noise, or turning towards a sound or a voice; each row says which. Several bodies list turning later than startling, but 1177 and Uruguay's booklet say that newborns already turn the head towards sounds (1177: by a reflex that goes away). Reacting to their own name is a separate milestone.",
    rows: [
      { body: "CDC (USA)", age: "2 months; 4 months", kind: "list", what: "2 months: reacts to loud sounds. 4 months: turns head towards the sound of your voice.", refs: ["cdc-milestone-checklists"], points: [2, 4], general: "cdc" },
      { body: "HSE (Ireland)", age: "1, 2, 4 and 6 months", kind: "avg", what: "1 month: will be alert to sounds, and you may notice that loud noises startle them. 2 months: will respond to your voice. 4 months: moves their body towards a voice. 6 months: may turn and look towards new sounds and noises.", refs: ["hse-milestones-0-6m"], general: "hse", points: [1, 2, 4, 6], seek: "Contact the GP or public health nurse if the baby does not startle to loud noises at 1 month; there is no need to wait for the 6 week check.", seekAt: [1] },
      { body: "BIÖG (Germany)", age: "After birth; 2 to 3 months", kind: "typ", what: "After birth: startles at sudden loud noises. 2 to 3 months: moves the head towards a sound. Also named, not drawn: at about 3 to 5 weeks, looks for the source of familiar sounds with the eyes; at 5 to 6 months, reacts to distant sounds such as a doorbell; at 1 year, looks for where a sound such as music comes from.", refs: ["bioeg-hoerueberpruefung", "bioeg-hoervermoegen"], points: [0], range: [2, 3], seek: "Have your child's hearing checked by a doctor whenever you doubt that they hear well. One unusual reaction need not mean that the hearing is damaged." },
      { body: "1177 (Sweden)", age: "From birth; about 3 months", kind: "typ", what: "Newborns turn the head towards sounds by reflex, which goes away later. At about 3 months babies can turn the head towards a sound on purpose, for example a parent's voice.", refs: ["se-1177-utveckling-0-6m"], points: [0, 3] },
      { body: "French child health record (Ministry of Health)", age: "2nd week; 1 month; 2 months", kind: "check", what: "The doctor's check-up in the 2nd week asks whether the baby reacts to sounds (not drawn). The one at 1 month asks whether the baby reacts, startles or stops what they are doing at a voice and at a noise. From 2 months the check-ups ask whether the baby turns round to a sound made out of sight (asked again at later check-ups, not drawn).", refs: ["fr-carnet-de-sante-2025"], points: [1, 2], seek: "See a doctor if you suspect a hearing problem. From birth, watch for a child who does not react to unexpected noises." },
      { body: "UNICEF", age: "2 months", kind: "undef", what: "Is alerted by sounds and turns towards them.", refs: ["unicef-milestones-2m"], points: [2], seek: "Speak to your paediatrician if the baby has no response to loud noises at 2 months.", seekAt: [2] },
      { body: "Uruguay (¡Hola, bebé!)", age: "Newborn; birth to 3 months", kind: "typ", what: "Newborn: can tell which direction sounds come from and turns the head that way. Birth to 3 months: reacts to sounds in the home with some change in the body or, after 3 months, by turning the head. The booklet does not say how the two fit together.", refs: ["ucc-hola-bebe"], points: [0], range: [0, 3] },
    ],
    none: "No item for startling at or turning towards sounds: the Canadian Paediatric Society's table (it lists responding to music at 12 to 14 months). Not looked at for this: the American Academy of Pediatrics, the Danish Health Authority, Health New Zealand, the Netherlands Youth Institute, the NHS and Santé publique France. Not added: Singapore's booklet, which has an item for it.",
  },
  {
    id: "first-tooth-in", area: "body", short: "First tooth", title: "Getting the first tooth",
    intro: "When the first baby tooth comes through the gum, usually a front tooth at the bottom. This is a change in the body, not a skill. Losing the first baby tooth is on the 5 to 12 years page.",
    rows: [
      { body: "NHS (England)", age: "Around 6 months", kind: "typ", what: "Most babies start teething at around 6 months. Some start before 4 months and some after 12, and some are born with their first teeth; those ages are not drawn.", refs: ["nhs-teething"], points: [6] },
      { body: "HSE (Ireland)", age: "6 months or later", kind: "typ", what: "Teeth do not usually appear until the baby is 6 months old or later. Signs of teething may show from about 13 weeks.", refs: ["hse-teething"], points: [6], seek: "Get dental advice if there are no signs of teeth appearing by 14 months.", seekAt: [14] },
      { body: "American Academy of Pediatrics", age: "6 to 12 months; usually around 6", kind: "typ", what: "Most babies develop teeth between 6 and 12 months, and a first tooth usually appears at around 6 months. It says some babies have no teeth by their first birthday.", refs: ["aap-first-tooth"], range: [6, 12], points: [6] },
      { body: "NHS inform (Scotland)", age: "6 to 12 months", kind: "typ", what: "Milk teeth normally start to come through at this age.", refs: ["nhsinform-teeth"], range: [6, 12] },
      { body: "Health Promotion Board (Singapore)", age: "Around 6 months", kind: "typ", what: "Baby teeth start to come through at around 6 months; it says the time varies from child to child.", refs: ["hpb-baby-teeth-fall-out"], points: [6] },
      { body: "Better Health Channel (Victoria, Australia)", age: "6 to 10 months", kind: "typ", what: "The age its table gives for the lower front teeth, the first to come through. It says one child may have a first tooth at only a few months old and another not until 12 months or more; those ages are not drawn.", refs: ["bhc-teeth-development"], range: [6, 10] },
      { body: "Health New Zealand", age: "About 5 or 6 months", kind: "typ", what: "The first tooth doesn't usually show until then. Its chart, which it says is approximate, gives 6 to 10 months for the lower front teeth; that is not drawn.", refs: ["healthnz-he7012"], range: [5, 6] },
      { body: "Danish Health Authority", age: "Around 6 months", kind: "typ", what: "The teeth begin to break through around this age. By 1 year most children have about 8 of their 20 baby teeth.", refs: ["sst-sunde-boern-2019"], points: [6] },
      { body: "1177 (Sweden)", age: "6 to 8 months", kind: "typ", what: "A baby's teeth begin to come through at this age. This is one line at the end of its page on brushing teeth.", refs: ["se-1177-borsta-tander"], range: [6, 8] },
      { body: "Canadian Paediatric Society", age: "About 6 months", kind: "typ", what: "The first baby tooth usually comes at about 6 months, but teeth may appear as early as 3 months or as late as 12; those ages are not drawn.", refs: ["cps-healthy-teeth"], points: [6] },
      { body: "Uruguay (¡Hola, bebé!)", age: "Around 6 months", kind: "typ", what: "The first teeth usually appear around this age, with a lot of variation; for some children it is around 1 year.", refs: ["ucc-hola-bebe"], points: [6] },
    ],
    none: "No item for teeth: the milestone lists of CDC and UNICEF.",
  },
];

/** Every reference id used by the rows, in order of first use (references.json starts in this order). */
export function citationOrder(): string[] {
  const seen: string[] = [];
  for (const s of SECTIONS) {
    for (const r of s.rows) for (const id of r.refs) if (!seen.includes(id)) seen.push(id);
    for (const id of s.noneRefs ?? []) if (!seen.includes(id)) seen.push(id);
  }
  return seen;
}

/**
 * Age bands for the "By age" page. A band runs from its start up to, but not including, its end; the last band
 * includes its end. Nothing new is drawn: a row is listed in every band that one of its own ages falls in (rowInBand).
 */
export interface Band { id: string; from: number; to: number; title: string; span: string }
export const BANDS: Band[] = [
  { id: "m0-6", from: 0, to: 6, title: "Birth to 6 months", span: "From birth up to, not including, 6 months." },
  { id: "m6-9", from: 6, to: 9, title: "6 to 9 months", span: "From 6 months up to, not including, 9 months." },
  { id: "m9-12", from: 9, to: 12, title: "9 to 12 months", span: "From 9 months up to, not including, 12 months." },
  { id: "m12-15", from: 12, to: 15, title: "12 to 15 months", span: "From 12 months up to, not including, 15 months." },
  { id: "m15-18", from: 15, to: 18, title: "15 to 18 months", span: "From 15 months up to, not including, 18 months." },
  { id: "m18-24", from: 18, to: 24, title: "18 months to 2 years", span: "From 18 months up to and including 2 years." },
];

const inBand = (b: Band, m: number) => m >= b.from && (b.to === MAX_MONTHS ? m <= b.to : m < b.to);

/** True when one of the row's own ages falls in the band: a single age in it, or a range that runs into it (a range
 *  that ends exactly where the band starts, such as 8 to 12 months for the band from 12, is not counted). Percentile ticks and
 *  seek-advice ages are not used for this: ticks lie inside WHO's range, and seek-advice ages are listed apart. */
/** Weeks in a year over months in a year: 52/12. A band's edges in weeks, used only to place rows given in weeks. */
export const WEEKS_PER_MONTH = 52 / 12;
export function rowInBand(r: Row, b: Band): boolean {
  if (r.weeks && r.weeks[0] < b.to * WEEKS_PER_MONTH && r.weeks[1] >= b.from * WEEKS_PER_MONTH) return true;
  if (r.range && r.range[0] < b.to && r.range[1] > b.from) return true;
  return (r.points ?? []).some((p) => inBand(b, p));
}

/** Seek-advice ages of a row that fall in the band. */
export const seekInBand = (r: Row, b: Band): number[] => (r.seekAt ?? []).filter((m) => inBand(b, m));
/** True when the row's seek-advice ages for younger children still apply in this band and none falls in it. */
export const seekBefore = (r: Row, b: Band): boolean => !seekInBand(r, b).length && (r.seekAt ?? []).some((m) => m < b.from);

/** Lines with the same body and the same words (one line for several milestones) as one, with the milestones' names. */
export interface SeekLine { names: string[]; body: string; seek: string; refs: string[] }
export function mergeSeek(list: { section: Section; row: Row }[]): SeekLine[] {
  const out = new Map<string, SeekLine>();
  for (const { section, row } of list) {
    const key = `${row.body}|${row.seek}`, l = out.get(key);
    if (l) l.names.push(section.short); else out.set(key, { names: [section.short], body: row.body, seek: row.seek!, refs: row.seekRefs ?? row.refs });
  }
  return [...out.values()];
}

export interface BandView { band: Band; groups: { section: Section; rows: Row[] }[]; seek: { section: Section; row: Row }[]; seekEarlier: { section: Section; row: Row }[] }

/** For each band: the rows of each milestone whose ages fall in it, in the milestone page's order, and the rows whose
 *  seek-advice ages fall in it. A line such as "by 12 months" still applies to an older child, so `seekEarlier` keeps
 *  the lines whose ages are all in earlier bands. */
export function byAge(): BandView[] {
  return BANDS.map((band) => ({
    band,
    groups: SECTIONS.map((section) => ({ section, rows: section.rows.filter((r) => rowInBand(r, band)) })).filter((g) => g.rows.length),
    seek: SECTIONS.flatMap((section) => section.rows.filter((r) => seekInBand(r, band).length).map((row) => ({ section, row }))),
    seekEarlier: SECTIONS.flatMap((section) => section.rows.filter((r) => seekBefore(r, band)).map((row) => ({ section, row }))),
  }));
}

/** Rows with no single age, so in no band. */
export const undated = (): { section: Section; row: Row }[] =>
  SECTIONS.flatMap((section) => section.rows.filter((r) => !r.range && !r.points?.length && !r.weeks).map((row) => ({ section, row })));

/** A scale's span in months: birth to 2 years on the first pages, 2 to 5 years on the later ones, 7 to 17 years on the
 *  puberty page. With years, the scale is labelled in years (positions are still months). */
export interface Span { from: number; to: number; label: string; years?: boolean }
export const SPAN_0_2: Span = { from: 0, to: MAX_MONTHS, label: "0 to 24 months" };

/** Position on a scale, as a CSS percentage. */
export const pctOn = (months: number, span: Span): string => `${Math.round(((months - span.from) / (span.to - span.from)) * 10000) / 100}%`;
export const pct = (months: number): string => pctOn(months, SPAN_0_2);
