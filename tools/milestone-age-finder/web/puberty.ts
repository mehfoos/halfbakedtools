// The puberty page: each body's own ages for when puberty starts and for the first period, in its own row, with what
// that age means. Same rules as web/milestones.ts: every row was read from the owner's copy (references.json), rows are
// never merged, "what" is this site's paraphrase. Ages are in months, as on the other pages; the scale runs from 6 to
// 18 years and is labelled in years. seekAt = the ages in the body's own line on when to see a professional, and for
// puberty a line can name an age that is too early as well as one that is too late.

import { KINDS, type Kind, type Row, type Span } from "./milestones.ts";

export const SPAN_PUB: Span = { from: 72, to: 216, label: "6 to 18 years", years: true };

export const KINDS_PUB: Record<Kind, { label: string; meaning: string }> = {
  ...KINDS,
  normal: { label: "Normal range", meaning: "The ages between which the body says it is normal for puberty to start, or that it can start at any time. Where the body also gives an average, it is drawn as a dot." },
  typ: { label: "Usual", meaning: "The ages at which the body says puberty usually or typically starts. For the first period, the age band under which the body lists it among the usual changes." },
  avg: { label: "Average", meaning: "The body's own word for its age." },
};

/** A puberty topic: the same shape as a milestone, without an area of development. */
export interface PubertySection { id: string; short: string; title: string; intro: string; rows: Row[]; none: string; noneRefs?: string[] }

const NHS = "NHS (England)";
const HSE = "HSE (Ireland)";
const AAP = "American Academy of Pediatrics";
const RCN = "Raising Children Network (Australia)";
const SE = "1177 (Sweden)";

const NHS_SEEK = "See a GP if you think the child may have early or delayed puberty. It says signs before 8 years could be early puberty, and not having started by 15 years could be delayed puberty.";
const HSE_SEEK = "Contact the GP if puberty starts before 8 years or has not started by 14 years. This line is for all children.";
const NHS_ROW: Row = { body: NHS, age: "8 to 14 years", kind: "normal", what: "Normal for puberty to start any time between 8 and 14 years. The page gives the same ages for boys and girls.", refs: ["nhs-early-delayed-puberty"], range: [96, 168], seek: NHS_SEEK, seekAt: [96, 180] };

export const SECTIONS_PUB: PubertySection[] = [
  {
    id: "start-girls", short: "Girls", title: "Puberty starting in girls",
    intro: "The first signs of puberty. For most girls the first sign is breasts starting to grow (\"breast buds\"); some bodies say pubic hair can come first. The NHS gives one range for all children, so its row is the same here and for boys.",
    rows: [
      NHS_ROW,
      { body: HSE, age: "8 to 13 years; average 11 years", kind: "normal", what: "Normal to begin at any point between 8 and 13 years; the average age to start is 11 years. It calls it early puberty when girls have signs before 8 years, and delayed puberty when girls have not started to develop breasts by 13 years.", refs: ["hse-early-delayed-puberty"], range: [96, 156], points: [132], seek: HSE_SEEK, seekAt: [96, 168] },
      { body: AAP, age: "8 to 13 years", kind: "typ", what: "Girls usually begin puberty between 8 and 13 years. Its 2014 page says breast budding starts around 10 years, as early as 8 years for some girls and not until 13 years for others; that age is not drawn.", refs: ["aap-girls-puberty", "aap-puberty-changes"], range: [96, 156], seek: "Contact the paediatrician if pubertal changes begin before 8 years, or if there are none by 13 years.", seekAt: [96, 156] },
      { body: RCN, age: "8 to 13 years", kind: "normal", what: "Puberty typically starts at 10 to 11 years for girls, but it is normal for the start to range from 8 to 13 years. The typical ages are not drawn.", refs: ["rcn-puberty-early-late", "rcn-puberty-physical-changes"], range: [96, 156], seek: "Talk with the child's GP if you are concerned. It says puberty is early if it starts before 8 years in girls, and late if there are no signs by 13 years.", seekAt: [96, 156] },
      { body: SE, age: "8 to 13 years", kind: "typ", what: "Children with a girl's body usually enter puberty between 8 and 13 years; it can happen earlier or later. It also says most children enter puberty some time between 8 and 14 years.", refs: ["se-1177-puberteten"], range: [96, 156], seek: "Contact the child health centre (BVC) or a health centre if the child is early or late in puberty; the school health service can also be contacted. It calls puberty late if a child with a girl's body has no signs of puberty at 13 years; it gives no age for early.", seekAt: [156] },
    ],
    none: "",
  },
  {
    id: "start-boys", short: "Boys", title: "Puberty starting in boys",
    intro: "The first signs of puberty. For most boys the first sign is the testicles growing. The NHS gives one range for all children, so its row is the same here and for girls.",
    rows: [
      NHS_ROW,
      { body: HSE, age: "9 to 14 years; average 12 years", kind: "normal", what: "Normal to begin at any point between 9 and 14 years; the average age to start is 12 years. It calls it early puberty when boys have signs before 9 years, and delayed puberty when boys have no signs of testicular development by 14 years.", refs: ["hse-early-delayed-puberty"], range: [108, 168], points: [144], seek: HSE_SEEK, seekAt: [96, 168] },
      { body: AAP, age: "9 to 14 years; average 11 years", kind: "normal", what: "The first sign, the testes growing, comes at an average age of 11 years but may come any time between 9 and 14 years. It says boys start puberty about a year later than girls.", refs: ["aap-puberty-changes"], range: [108, 168], points: [132], seek: "Have the boy checked by the paediatrician if puberty begins before 9 years; consult the paediatrician if there are no signs of puberty by 14 years.", seekAt: [108, 168] },
      { body: RCN, age: "9 to 14 years", kind: "normal", what: "Puberty typically starts at 11 to 12 years for boys, but it is normal for the start to range from 9 to 14 years. The typical ages are not drawn.", refs: ["rcn-puberty-early-late", "rcn-puberty-physical-changes"], range: [108, 168], seek: "Talk with the child's GP if you are concerned. It says puberty is early if it starts before 9 years in boys, and late if there are no signs by 14 years.", seekAt: [108, 168] },
      { body: SE, age: "11 to 14 years", kind: "typ", what: "Children with a boy's body usually enter puberty between 11 and 14 years; it can happen earlier or later. It also says most children enter puberty some time between 8 and 14 years.", refs: ["se-1177-puberteten"], range: [132, 168], seek: "Contact the child health centre (BVC) or a health centre if the child is early or late in puberty; the school health service can also be contacted. It calls puberty late if a child with a boy's body has no signs of puberty at 14 years; it gives no age for early.", seekAt: [168] },
    ],
    none: "",
  },
  {
    id: "first-period", short: "First period", title: "The first period",
    intro: "A girl's first menstrual period. The bodies tie it to when breasts started growing, so it comes some time after the start of puberty.",
    rows: [
      { body: AAP, age: "Around 12 years (average)", kind: "avg", what: "The average age for a first period in the United States is around 12 years; most girls have it within 2 to 3 years of breast buds. Its 2014 page says the first period comes on average just before girls turn 13, about 18 months to 2 years after puberty starts; that age is not drawn.", refs: ["aap-girls-puberty", "aap-puberty-changes"], points: [144] },
      { body: RCN, age: "12 to 14 years", kind: "typ", what: "Listed among the changes at 12 to 14 years: periods usually start about 2 years after breasts start growing, but it can be up to 4 years afterwards.", refs: ["rcn-puberty-early-late", "rcn-puberty-physical-changes"], range: [144, 168], seek: "Talk with the child's GP if you are concerned. It says puberty is late if a girl shows other signs of puberty but has not had her first period by 16 years.", seekAt: [192] },
    ],
    none: "No age for the first period: 1177 says it usually comes about 2 years after breasts start growing. HSE gives no usual age; it counts it as delayed puberty if a girl has developed breasts but her periods have not started by 15 years, and says to talk to a GP if a girl starts her periods before 8 years without breast development. The NHS page gives no age for it.",
    noneRefs: ["se-1177-puberteten", "hse-early-delayed-puberty", "nhs-early-delayed-puberty"],
  },
];

/** Every reference id these rows use, in order of first use. */
export function citationOrderPub(): string[] {
  const seen: string[] = [];
  for (const s of SECTIONS_PUB) {
    for (const r of s.rows) for (const id of r.refs) if (!seen.includes(id)) seen.push(id);
    for (const id of s.noneRefs ?? []) if (!seen.includes(id)) seen.push(id);
  }
  return seen;
}
