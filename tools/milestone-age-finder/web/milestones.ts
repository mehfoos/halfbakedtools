// The tool's data: each body's own age for each milestone, in its own row, with what that age means.
// Every row was read from the owner's copy of the body's page (references.json) and is logged in VERIFICATION.md.
// Rows are never averaged or merged. "what" is this site's paraphrase; a body's own short label is in double quotes.
// Ages are in months. range = a range the body gives; points = single ages; ticks = WHO's 50th and 90th percentiles;
// seekAt = the ages in a "seek advice if not by" line. A row with none of these has no single age to draw.

export type Kind = "bounds" | "p90" | "list" | "avg" | "most" | "typ" | "all" | "undef";

export const KINDS: Record<Kind, { label: string; meaning: string }> = {
  bounds: { label: "WHO bounds", meaning: "The ages WHO prints as the earliest and latest bounds for the skill among the children it studied. They equal the 1st and 99th percentiles in its second table." },
  p90: { label: "90% age", meaning: "The age when 90% of Singapore children have achieved the skill." },
  list: { label: "Checklist age", meaning: "The check-up age at which CDC lists the skill, chosen so that about 75% or more of children would be expected to show it by then. Lists exist only for 2, 4, 6, 9, 12, 15 and 18 months, then 2 years, so the age can be later than when most children do it." },
  avg: { label: "Average", meaning: "The body's own word for its ages." },
  most: { label: "Most can at this age", meaning: "What the body says most children can do at the stated age. No share is given." },
  typ: { label: "Typical", meaning: "An age or range given in prose, or what the body says many children do." },
  all: { label: "All by", meaning: "An age by which the body says all normally developing children do it." },
  undef: { label: "Not defined", meaning: "The page does not say what its ages mean, and shows no date or source." },
};

export interface Row {
  body: string; age: string; kind: Kind; what: string; refs: string[];
  range?: [number, number]; points?: number[]; ticks?: number[];
  seek?: string; seekAt?: number[];
}
export interface Section { id: string; short: string; title: string; intro: string; rows: Row[]; none: string; noneRefs?: string[] }

/** The scale drawn beside each row runs from birth to this age. */
export const MAX_MONTHS = 24;

const GEN_CDC = "For every item on its lists: talk with the doctor if the child is not meeting one or more milestones.";
const GEN_HPB = "For every item on its lists: discuss with the doctor any milestone the child has not achieved.";
const GEN_CPS = "For the whole table: speak with the doctor about any concern, or if the child seems behind in more than one area.";

export const SECTIONS: Section[] = [
  {
    id: "sitting", short: "Sitting", title: "Sitting without support",
    intro: "Bodies mean slightly different things: staying seated when placed upright, with or without the hands for balance. Getting into a sitting position unaided is a later skill and is not shown here.",
    rows: [
      { body: "World Health Organization", age: "3.8 to 9.2 months", kind: "bounds", what: "\"Sitting without support\". WHO's 50th percentile is 5.9 months and its 90th is 7.5.", refs: ["who-motor-windows-table", "who-motor-percentiles-table"], range: [3.8, 9.2], ticks: [5.9, 7.5] },
      { body: "Health Promotion Board (Singapore)", age: "7.5 months", kind: "p90", what: "Sits alone for more than 5 seconds without props; hands may rest on the legs or the floor.", refs: ["hpb-health-booklet"], points: [7.5], seek: GEN_HPB },
      { body: "CDC (USA)", age: "9 months", kind: "list", what: "\"Sits without support\". CDC has no list between 6 and 9 months.", refs: ["cdc-milestone-checklists", "cdc-checklists-key-points"], points: [9], seek: GEN_CDC },
      { body: "HSE (Ireland)", age: "7 months", kind: "avg", what: "May be able to sit without support.", refs: ["hse-milestones-7-12m"], points: [7], seek: "Contact the GP or public health nurse if the baby is not sitting independently at 8 months.", seekAt: [8] },
      { body: "American Academy of Pediatrics", age: "6 to 8 months", kind: "typ", what: "Stays sitting without leaning on the arms when placed upright.", refs: ["aap-movement-4-7m", "aap-movement-8-12m"], range: [6, 8], seek: "Tell the paediatrician if the baby is not sitting unaided by 9 months.", seekAt: [9] },
      { body: "Canadian Paediatric Society", age: "End of 8 months", kind: "most", what: "Sit on their own.", refs: ["cps-childs-development"], points: [8], seek: GEN_CPS },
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
    id: "crawling", short: "Crawling", title: "Crawling and getting around",
    intro: "Seven of the bodies read say some children never crawl, or get around in another way such as bottom shuffling. The checklists of CDC and Singapore have no crawling item.",
    rows: [
      { body: "World Health Organization", age: "5.2 to 13.5 months", kind: "bounds", what: "\"Hands-and-knees crawling\" only. WHO's 50th percentile is 8.3 months and its 90th is 10.5. Its tables do not say whether children who never crawled are counted.", refs: ["who-motor-windows-table", "who-motor-percentiles-table"], range: [5.2, 13.5], ticks: [8.3, 10.5] },
      { body: "HSE (Ireland)", age: "9 months", kind: "avg", what: "May crawl on hands and knees.", refs: ["hse-milestones-7-12m"], points: [9], seek: "Contact the GP or public health nurse if the baby has not started to move around at 9 months (bottom shuffling counts), or has no form of independent mobility at 12 months.", seekAt: [9, 12] },
      { body: "American Academy of Pediatrics", age: "7 to 10 months", kind: "typ", what: "Crawling is usually mastered in this range. A few children never crawl, which it says is no cause for concern if both sides of the body are used equally.", refs: ["aap-movement-8-12m"], range: [7, 10] },
      { body: "NHS Best Start in Life (England)", age: "Around 7 to 10 months", kind: "typ", what: "Will probably start crawling; not all babies crawl, some bottom shuffle.", refs: ["nhs-baby-moves"], range: [7, 10], seek: "If you are worried that the baby is not showing any signs of moving by 12 months, ask the health visitor.", seekAt: [12] },
      { body: "BIÖG (Germany)", age: "7 to 10 months", kind: "typ", what: "Starts to move around independently, each child in its own way. Some children leave these stages out.", refs: ["bioeg-infografik-motorik", "bioeg-bewegungsentwicklung"], range: [7, 10] },
      { body: "1177 (Sweden)", age: "From 6 to 8 months", kind: "typ", what: "Most try to get on hands and knees and in time learn to crawl; some do not crawl at all.", refs: ["se-1177-utveckling-6-12m"], range: [6, 8] },
      { body: "Danish Health Authority", age: "9 to 12 months", kind: "typ", what: "Gets up on all fours and may begin to crawl: some at 9 months, others a little later. Some skip crawling.", refs: ["sst-sunde-boern-2019"], range: [9, 12] },
      { body: "Netherlands Youth Institute (NJi)", age: "About 6 months", kind: "typ", what: "Around this time many babies begin to crawl, often on the tummy first. Some shuffle sitting; some skip it.", refs: ["nji-baby-motoriek"], points: [6] },
      { body: "UNICEF", age: "9 months (starting)", kind: "undef", what: "Starting to crawl.", refs: ["unicef-milestones-9m"], points: [9] },
      { body: "Canadian Paediatric Society", age: "Listed at 12 to 14 months", kind: "most", what: "Crawl on hands and knees, or scoot on their bottom. This is an age at which most can, not when crawling starts.", refs: ["cps-childs-development"], range: [12, 14], seek: GEN_CPS },
      { body: "Uruguay (¡Hola, bebé!)", age: "8 to 12 months", kind: "typ", what: "In this age band the baby begins to crawl; some babies do not crawl, which it calls normal.", refs: ["ucc-hola-bebe"], range: [8, 12] },
    ],
    none: "No age found: Santé publique France; Health New Zealand's Well Child book.",
  },
  {
    id: "standing", short: "Standing", title: "Standing alone",
    intro: "Standing alone, without holding on. Pulling up to stand and standing while holding on come earlier and are not shown here.",
    rows: [
      { body: "World Health Organization", age: "6.9 to 16.9 months", kind: "bounds", what: "\"Standing alone\". WHO's 50th percentile is 10.8 months, its 75th 12.0 and its 90th 13.4.", refs: ["who-motor-windows-table", "who-motor-percentiles-table"], range: [6.9, 16.9], ticks: [10.8, 13.4] },
      { body: "Health Promotion Board (Singapore)", age: "14.5 months", kind: "p90", what: "Stands alone for 10 seconds or more without holding on.", refs: ["hpb-health-booklet"], points: [14.5], seek: GEN_HPB },
      { body: "HSE (Ireland)", age: "11 months", kind: "avg", what: "May stand alone.", refs: ["hse-milestones-7-12m", "hse-milestones-1-2y"], points: [11], seek: "Contact the GP or public health nurse if the toddler is not standing independently at 16 months.", seekAt: [16] },
      { body: "Canadian Paediatric Society", age: "12 to 14 months", kind: "most", what: "Stand briefly without support.", refs: ["cps-childs-development"], range: [12, 14], seek: GEN_CPS },
      { body: "1177 (Sweden)", age: "10 to 12 months", kind: "typ", what: "Children usually have fairly good balance and can stand a short while without support.", refs: ["se-1177-utveckling-6-12m"], range: [10, 12] },
      { body: "Danish Health Authority", age: "9 to 12 months", kind: "typ", what: "Practises standing without support.", refs: ["sst-sunde-boern-2019"], range: [9, 12] },
    ],
    none: "No item for standing alone: CDC's checklists (they list pulling up to stand at 12 months). No age found for standing alone: American Academy of Pediatrics, NHS, Netherlands Youth Institute, Santé publique France, BIÖG, Uruguay, Health New Zealand. UNICEF's 1 year page says a 1-year-old may be able to stand on their own, without listing it as a milestone.",
  },
  {
    id: "walking", short: "Walking", title: "Walking alone",
    intro: "The skill differs from body to body: first steps, a few steps, walking without holding on, walking well. Each row says which. The American Academy of Pediatrics says most children go from first steps to confident walking within days; the Netherlands Youth Institute says walking stays wobbly for the first weeks.",
    rows: [
      { body: "World Health Organization", age: "8.2 to 17.6 months", kind: "bounds", what: "\"Walking alone\". WHO's 50th percentile is 12.0 months and its 90th is 14.4.", refs: ["who-motor-windows-table", "who-motor-percentiles-table"], range: [8.2, 17.6], ticks: [12.0, 14.4] },
      { body: "CDC (USA)", age: "15 months; 18 months", kind: "list", what: "15 months: takes a few steps on their own. 18 months: walks without holding on to anyone or anything.", refs: ["cdc-milestone-checklists", "cdc-checklists-key-points"], points: [15, 18], seek: GEN_CDC },
      { body: "Health Promotion Board (Singapore)", age: "16 months", kind: "p90", what: "Walks well with good balance and rarely falls. It has no item for first steps.", refs: ["hpb-health-booklet"], points: [16], seek: GEN_HPB },
      { body: "HSE (Ireland)", age: "12 months; 14 months", kind: "avg", what: "12 months: may take first steps without help. 14 months: will start to walk independently.", refs: ["hse-milestones-7-12m", "hse-milestones-1-2y"], points: [12, 14], seek: "Contact the GP or public health nurse if the toddler is not walking independently at 20 months, or cannot walk steadily at 24 months.", seekAt: [20, 24] },
      { body: "American Academy of Pediatrics", age: "Around the first birthday", kind: "typ", what: "Many babies take their first steps then; it says walking earlier or later is normal.", refs: ["aap-movement-8-12m"], points: [12] },
      { body: "Canadian Paediatric Society", age: "12 to 14 months; 18 months", kind: "most", what: "12 to 14 months: walks holding a hand and may take 2 or 3 steps alone. 18 months: walks without help.", refs: ["cps-childs-development"], range: [12, 14], points: [18], seek: GEN_CPS },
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
export function rowInBand(r: Row, b: Band): boolean {
  if (r.range && r.range[0] < b.to && r.range[1] > b.from) return true;
  return (r.points ?? []).some((p) => inBand(b, p));
}

/** Seek-advice ages of a row that fall in the band. */
export const seekInBand = (r: Row, b: Band): number[] => (r.seekAt ?? []).filter((m) => inBand(b, m));

export interface BandView { band: Band; groups: { section: Section; rows: Row[] }[]; seek: { section: Section; row: Row }[] }

/** For each band: the rows of each milestone whose ages fall in it, in the milestone page's order, and the rows whose
 *  seek-advice ages fall in it. */
export function byAge(): BandView[] {
  return BANDS.map((band) => ({
    band,
    groups: SECTIONS.map((section) => ({ section, rows: section.rows.filter((r) => rowInBand(r, band)) })).filter((g) => g.rows.length),
    seek: SECTIONS.flatMap((section) => section.rows.filter((r) => seekInBand(r, band).length).map((row) => ({ section, row }))),
  }));
}

/** Rows with no single age, so in no band. */
export const undated = (): { section: Section; row: Row }[] =>
  SECTIONS.flatMap((section) => section.rows.filter((r) => !r.range && !r.points?.length).map((row) => ({ section, row })));

/** Position on the scale, as a CSS percentage. */
export const pct = (months: number): string => `${Math.round((months / MAX_MONTHS) * 10000) / 100}%`;
