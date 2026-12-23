// The school-age page (about 5 to 12 years): each body's own age for skills, body changes and one kind of understanding, in its own row, with
// what that age means. Same rules as web/milestones.ts: every row was read from the owner's copy (references.json),
// rows are never merged, "what" is this site's paraphrase and a body's own short label is in double quotes. Ages are in
// months, as on the other pages; the scale runs from 4 to 16 years and is labelled in years. seekAt = the ages in the
// body's own line on when to get help. Adjacent age bands from one body are drawn as one bar, as on the other pages.

import { KINDS, type Kind, type Row, type Span } from "./milestones.ts";

export const SPAN_SA: Span = { from: 48, to: 192, label: "4 to 16 years", years: true };

export const KINDS_SA: Record<Kind, { label: string; meaning: string }> = {
  ...KINDS,
  list: { label: "Checklist age", meaning: "The check-up age at which CDC lists the skill: CDC says its lists show what most children (75% or more) can do by each age. Its last list is for 5 years." },
  most: { label: "Most can at this age", meaning: "What the body says most children do, or a child can do, at or by the stated age. No share is given." },
  typ: { label: "Typical", meaning: "An age or age band (for example 5 to 6 years) for which the body lists the thing as usual or common, or as something the child may or might do." },
  normal: { label: "Normal range", meaning: "The ages between which the body says it is normal, or between which it says children differ (some at the first age, others not until the second). Where it also gives a usual age, that age is drawn as a dot." },
  should: { label: "Should be able", meaning: "An age from which the body says children should be able to do it." },
  share: { label: "Share still wetting", meaning: "The share of children the body says still wet the bed at each age drawn. These are not ages by which children are dry." },
  until: { label: "Not before", meaning: "An age before which the body says most children are not ready, or should not do it on their own. It is not an age by which children can do it." },
  seekonly: { label: "Seek-advice age only", meaning: "The body gives no age for the thing itself from 5 years on (none at all, or only an age before 5, which the row names); the diamonds mark the ages in its line on when to get help." },
};

export type Group = "body" | "skills" | "thinking";
export const GROUPS: Record<Group, { title: string; blurb: string }> = {
  body: { title: "Body changes", blurb: "Losing the first baby tooth, having all the adult teeth, and staying dry at night." },
  skills: { title: "Skills", blurb: "Writing their name, riding a bike, tying shoelaces, doing up buttons, getting dressed, brushing teeth without help, hopping, skipping, catching, saying all the speech sounds, and coping with traffic alone." },
  thinking: { title: "Thinking", blurb: "Understanding that death is permanent." },
};

/** A school-age topic: the same shape as a milestone, grouped as a body change, a skill or thinking. */
export interface SchoolSection { id: string; group: Group; short: string; title: string; intro: string; rows: Row[]; none: string; noneRefs?: string[] }

const AAP = "American Academy of Pediatrics";
const RCN = "Raising Children Network (Australia)";
const BHC = "Better Health Channel (Victoria, Australia)";
const HPB = "Health Promotion Board (Singapore)";
const SE = "1177 (Sweden)";
const HSE = "HSE (Ireland)";
const CPS = "Canadian Paediatric Society";
const KH = "KidsHealth (New Zealand)";
const CDC = "CDC (USA)";
const NHS = "NHS (England)";
const WAL = "Welsh Government";
const NINF = "NHS inform (Scotland)";
const PHA = "Public Health Agency (Northern Ireland)";
const AHS = "Alberta Health Services (Canada)";
const NZ = "Health New Zealand";
const NJI = "Netherlands Youth Institute (NJi)";

export const SECTIONS_SA: SchoolSection[] = [
  {
    id: "first-tooth", group: "body", short: "First baby tooth", title: "Losing the first baby tooth",
    intro: "When baby teeth start to fall out to make way for adult teeth. The first to go are usually the front teeth at the bottom.",
    rows: [
      { body: AAP, age: "About 6 years", kind: "typ", what: "Baby teeth are ordinarily shed first at about 6 years, when the middle front teeth become loose. It says the back teeth (molars) are usually shed between 10 and 12 years and replaced by about 13 years; those ages are not drawn.", refs: ["aap-losing-baby-teeth"], points: [72] },
      { body: RCN, age: "From around 6 years", kind: "typ", what: "Children usually start losing their baby teeth from around 6 years. It says most children lose their baby teeth between 6 and 12 years, and that by about 12 years most have all their adult teeth except the wisdom teeth; those ages are not drawn.", refs: ["rcn-dental-5-8y"], points: [72], seek: "See the dentist if you are concerned about the child's teeth development. It says that if the baby teeth came late, the adult teeth will probably be late too." },
      { body: BHC, age: "About 6 years, up to 2 years earlier or later", kind: "normal", what: "Baby teeth start to become wobbly and fall out from about 6 years. It is perfectly normal for a child to lose their first tooth up to 2 years earlier or later than 6 years; the bar runs from 4 to 8 years, which is 6 years minus and plus 2. Its key points say baby teeth start to fall out between about 6 and 7 years, and its table gives 6 to 7 years for the middle front teeth; those are not drawn. It says girls generally lose teeth earlier than boys.", refs: ["bhc-teeth-development"], range: [48, 96], points: [72] },
      { body: HPB, age: "5 to 7 years", kind: "normal", what: "Every child is different: some lose their first baby tooth at 5 years, while others wait until 7 years. It says the middle front teeth are usually the first to be replaced, at around 6 to 7 years, and that all baby teeth should have fallen out by 12 years; those ages are not drawn.", refs: ["hpb-baby-teeth-fall-out"], range: [60, 84] },
      { body: SE, age: "5 to 7 years", kind: "typ", what: "Between 5 and 7 years the child loses its baby teeth and the permanent teeth come through (its summary of its page on how teeth develop, in a link box at the foot of its page on brushing children's teeth). Its page for 6 to 7 years lists losing baby teeth among what is common at that age.", refs: ["se-1177-borsta-tander", "se-1177-utveckling-6-7y"], range: [60, 84] },
      { body: HSE, age: "Around 5 to 6 years", kind: "typ", what: "At around 5 to 6 years the baby teeth begin to fall out and are replaced by permanent teeth, the front teeth at the bottom usually first. It says the child will be 12 years or more before the last baby tooth falls out; that age is not drawn. From its book My Child: 2 to 5 Years, printed p. 65.", refs: ["hse-my-child-2-5"], range: [60, 72] },
      { body: CPS, age: "Around 5 or 6 years", kind: "typ", what: "At around 5 or 6 years the child will start to lose their primary (baby) teeth.", refs: ["cps-healthy-teeth"], range: [60, 72] },
      { body: KH, age: "Around 6 years", kind: "typ", what: "The child will start to lose their baby teeth around the age of 6 years. It says most children have all their adult teeth, except the wisdom teeth, by 14 years; that age is not drawn. From its summary of its page on teeth at 5 to 18 years, in a link at the foot of its page on teeth at 1 to 5 years.", refs: ["kidshealth-teeth-1-5"], points: [72] },
    ],
    none: "No age: the Welsh Government's tips for 5 to 7 years say the child will start to lose their baby teeth; the sentence is outside its lists of what a child may do between two ages.",
    noneRefs: ["wales-child-5-7y"],
  },
  {
    id: "adult-teeth", group: "body", short: "Adult teeth", title: "Having all the adult teeth except the wisdom teeth",
    intro: "When all the baby teeth have been replaced and the adult teeth are through, not counting the wisdom teeth, which come years later or not at all.",
    rows: [
      { body: RCN, age: "By 12 years", kind: "most", what: "By 12 years most children have all their adult teeth except the wisdom teeth, which it says appear at around 18 to 20 years; those ages are not drawn.", refs: ["rcn-dental-care-9-11", "rcn-teen-dental-care"], points: [144] },
      { body: KH, age: "By 14 years", kind: "most", what: "Most children will have all their adult teeth, except the wisdom teeth, by 14 years. It says baby teeth go on falling out until about 12 years and wisdom teeth usually come through between 17 and 25; those ages are not drawn.", refs: ["kidshealth-teeth-5-to-18"], points: [168] },
      { body: NINF, age: "12 to 14 years", kind: "typ", what: "A child should have lost all their baby teeth and have a full set of 28 adult teeth between these ages. It says wisdom teeth can be expected between 17 and 21 years, and that not everyone has them; those ages are not drawn.", refs: ["nhsinform-teeth"], range: [144, 168] },
      { body: NHS, age: "11 to 14 years", kind: "typ", what: "After the first permanent back teeth, at about 6 or 7 years, the rest come through between 11 and 14 years. It says this in its advice on sealing the back teeth, and does not mention wisdom teeth.", refs: ["nhs-childrens-teeth"], range: [132, 168] },
    ],
    none: "Not comparable: the Health Promotion Board says all baby teeth should have fallen out by 12 years; the American Academy of Pediatrics says the back baby teeth are replaced by about 13 years; the Better Health Channel gives an age for each kind of tooth, and the last before the wisdom teeth, the second molars, come through between 11 and 13 years.",
    noneRefs: ["hpb-baby-teeth-fall-out", "aap-losing-baby-teeth", "bhc-teeth-development"],
  },
  {
    id: "dry-night", group: "body", short: "Dry at night", title: "Staying dry at night",
    intro: "Not wetting the bed at night. Most bodies give the share of children who still wet the bed at an age, not an age by which children are dry. Daytime wetting is a different matter, and several of these bodies say to see a doctor about it.",
    rows: [
      { body: HSE, age: "15% at 5 years", kind: "share", what: "Most children are not dry every night before their 5th birthday. 15% of children wet the bed from time to time at 5 years, and occasional wet beds after that age are common.", refs: ["hse-night-toilet-training"], points: [60], seek: "Talk to the GP if you are worried about bed wetting; the public health nurse can give extra support." },
      { body: AAP, age: "15% at 5 and 7 years; under 1% by 15 years", kind: "share", what: "Studies have shown that 15% of children wet the bed at 5 and 7 years, and fewer than 1% by 15 years. It says most children are toilet trained between 2 and 4 years but some may not stay dry at night until they are older, and that by the teen years almost all children are dry at night.", refs: ["aap-bedwetting"], points: [60, 84, 180], seek: "Talk with the child's doctor if you or the child are concerned about the bedwetting, or if a child who has been toilet trained for 6 months or longer suddenly begins wetting the bed." },
      { body: CPS, age: "Between 5 and 6 years", kind: "most", what: "Most children, but not all, stop bedwetting between 5 and 6 years. It also gives the share still wetting the bed: 15% at 5 years, 5% by 10 years and about 2% by 15 years without treatment; those shares are not drawn. It says that by 8 to 10 years bedwetting may start to affect the child's self-esteem and things like sleepovers, and that you can then talk to the health care provider about treatment.", refs: ["cps-bedwetting"], range: [60, 72], seek: "Talk to the health care provider if the child is still wetting past 5 to 6 years, is upset by the bedwetting, has daytime accidents, or has been dry for many months and suddenly starts wetting again.", seekAt: [60, 72] },
      { body: RCN, age: "1 in 5 at 5 years; 1 in 10 at 6 years", kind: "share", what: "At 5 years, 1 in 5 children still wets overnight; at 6 years, 1 in 10. Its page on development at 5 to 6 years says night-time wetting is typical up until 6 to 7 years, especially for boys; that is not drawn.", refs: ["rcn-bedwetting", "rcn-development-5-6y"], points: [60, 72], seek: "See the GP if the child still has regular night-time wetting at 8 years (its page on development at 6 to 8 years). See the GP if you or the child are upset or worried about the bedwetting.", seekAt: [96] },
      { body: SE, age: "No age; seek advice from 6 to 7 years", kind: "seekonly", what: "Wetting at night in children older than 5 years is called bedwetting (enuresis), and it is very common: at 6 to 7 years it is one of the most common health problems. Its page for 5 to 6 years says some children wet the bed, and to contact the child health centre for advice if it happens often.", refs: ["se-1177-sangvatning", "se-1177-utveckling-5-6y"], seek: "Contact a health centre or the school health service if the child wets the bed at night and is 6 to 7 years or older, asks for help, or starts wetting at night when it never did before.", seekAt: [72, 84], undrawn: "no age for being dry" },
    ],
    none: "No age: the NHS says many children under 5 wet the bed and that it can take time to learn to stay dry; its reasons to see a GP have no age.",
    noneRefs: ["nhs-bedwetting"],
  },
  {
    id: "own-name", group: "skills", short: "Own name", title: "Writing their own name",
    intro: "Writing their own name, or some of its letters, without copying it letter by letter from an adult.",
    rows: [
      { body: CDC, age: "5 years", kind: "list", what: "\"Writes some letters in her name\". CDC's lists stop at 5 years.", refs: ["cdc-milestone-checklists"], points: [60], general: "cdc" },
      { body: RCN, age: "5 to 6 years", kind: "typ", what: "Listed under what the child might do at 5 to 6 years: copy letters and write their own name.", refs: ["rcn-development-5-6y"], range: [60, 72], seek: "See the GP if at 5 to 6 years the child shows no interest in letters or in trying to write their own name.", seekAt: [60, 72] },
      { body: SE, age: "6 to 7 years", kind: "typ", what: "Listed among what is common at 6 to 7 years (\"Skriver sitt namn\", writes their name). Its page for 5 to 6 years lists wanting to be able to write their own name; that is not drawn.", refs: ["se-1177-utveckling-6-7y", "se-1177-utveckling-5-6y"], range: [72, 84] },
      { body: WAL, age: "5 to 6 years", kind: "typ", what: "Between 5 and 6 years the child may write one or two letters in their name. Between 6 and 7 years the child may copy short words and write some familiar words without help; that is not drawn.", refs: ["wales-child-5-7y"], range: [60, 72] },
    ],
    none: "",
  },
  {
    id: "bike", group: "skills", short: "Bike", title: "Riding a bike",
    intro: "Riding a two-wheeled bicycle. Not every body says whether stabilisers (training wheels) are on. Cycling in traffic is not covered here. Pedalling a tricycle is on the 2 to 5 years page.",
    rows: [
      { body: RCN, age: "5 years (can learn)", kind: "most", what: "At 5 years the child can learn how to ride a bike or jump rope.", refs: ["rcn-development-5-6y"], points: [60] },
      { body: SE, age: "5 to 6 years; 6 to 7 years", kind: "typ", what: "5 to 6 years: cycling is listed as common (\"Cyklar\"), and it says many children can cycle when they start school. 6 to 7 years: listed as common, riding a two-wheeler without stabilisers.", refs: ["se-1177-utveckling-5-6y", "se-1177-utveckling-6-7y"], range: [60, 84] },
      { body: WAL, age: "5 to 6 years", kind: "typ", what: "Between 5 and 6 years the child may be learning to swim or be able to ride a bike with or without stabilisers.", refs: ["wales-child-5-7y"], range: [60, 72] },
      { body: AAP, age: "4 to 7 years", kind: "most", what: "Between 4 and 7 years most children learn to ride a bike. The page was last updated in 2010 and comes from an AAP handout dated 2011.", refs: ["aap-biking"], range: [48, 84] },
    ],
    none: "",
  },
  {
    id: "shoelaces", group: "skills", short: "Shoelaces", title: "Tying shoelaces",
    intro: "Tying their own shoelaces.",
    rows: [
      { body: RCN, age: "5 to 6 years", kind: "typ", what: "Its page for 5 to 6 years says fine motor skills are improving, which leads to more independence with things like tying shoelaces. The paragraph is about 6-year-olds.", refs: ["rcn-development-5-6y"], range: [60, 72] },
      { body: SE, age: "6 to 7 years", kind: "typ", what: "Children at 6 to 7 years can often tie their shoes and cut out patterns or figures with scissors. Its page for 5 to 6 years says the child practises tying shoes; that is not drawn.", refs: ["se-1177-utveckling-6-7y", "se-1177-utveckling-5-6y"], range: [72, 84] },
      { body: WAL, age: "6 to 7 years", kind: "typ", what: "Between 6 and 7 years the child may be able to tie their shoes.", refs: ["wales-child-5-7y"], range: [72, 84] },
    ],
    none: "No age: Singapore's checklist for 4 to 6 years has dressing without help \"except for tying shoe laces\" at 54 months (90% age), and no item for tying them.",
    noneRefs: ["hpb-health-booklet"],
  },
  {
    id: "buttons", group: "skills", short: "Buttons", title: "Doing up buttons",
    intro: "Doing up their own buttons. Ages before 5 years are not drawn here; they are named under the rows.",
    rows: [
      { body: CDC, age: "5 years", kind: "list", what: "\"Buttons some buttons\". CDC's lists stop at 5 years.", refs: ["cdc-milestone-checklists"], points: [60], general: "cdc" },
      { body: RCN, age: "5 to 6 years", kind: "typ", what: "Its page for 5 to 6 years says fine motor skills are improving, which leads to more independence with things like using zips and buttons. It says the skill is improving, not that the child can do it. The sentence follows two about 6-year-olds, in a section that begins \"At 5 years\".", refs: ["rcn-development-5-6y"], range: [60, 72] },
      { body: SE, age: "5 to 6 years", kind: "typ", what: "Doing up buttons (\"Knäpper knappar\") is listed among what is common at 5 to 6 years; the page also says the child can now do up buttons.", refs: ["se-1177-utveckling-5-6y"], range: [60, 72] },
    ],
    none: "Before 5 years: the American Academy of Pediatrics lists \"Unbuttons and buttons medium-size buttons\" at 4 to 5 years, and 1177 says doing up big buttons usually goes well at 4 to 5 years. CDC's list for 4 years has unbuttoning some buttons. Singapore's checklist for 4 to 6 years has dressing without help \"except for tying shoe laces, buttoning or zipping the back of dresses\" at 54 months (90% age), and no item for buttons.",
    noneRefs: ["aap-milestones-4-5y", "se-1177-utveckling-4-5y", "cdc-milestone-checklists", "hpb-health-booklet"],
  },
  {
    id: "dressing-alone", group: "skills", short: "Dressing", title: "Getting dressed without help",
    intro: "Putting on their own clothes without help. Ages before 5 years are on the 2 to 5 years page and are named under the rows.",
    rows: [
      { body: AAP, age: "5 years", kind: "most", what: "At 5 years, children can tie knots and get dressed independently. From its checklist for the 5-year check-up, which also asks whether the child can get dressed and undressed independently; its 6-year checklist asks whether the child can get themselves dressed.", refs: ["aap-checkup-5y", "aap-checkup-6y"], points: [60] },
      { body: SE, age: "5 to 6 years", kind: "typ", what: "Dressing themselves (\"Klär på sig själv\") is listed among what is common at 5 to 6 years; the page also says the child can now dress themselves.", refs: ["se-1177-utveckling-5-6y"], range: [60, 72] },
      { body: RCN, age: "No age; seek advice at 6 to 8 years", kind: "seekonly", what: "Its pages for 5 to 6 and 6 to 8 years give no age for dressing.", refs: ["rcn-development-6-8y"], seek: "See the GP if at 6 to 8 years the child can't get dressed or undressed independently (its page on development at 6 to 8 years).", seekAt: [72, 96], undrawn: "no age for dressing" },
    ],
    none: "Before 5 years (on the 2 to 5 years page): the American Academy of Pediatrics lists dressing and undressing without assistance at 4 to 5 years; the Canadian Paediatric Society, dressing and undressing at 4 years; 1177, dressing in clothes without small, fiddly buttons at 4 to 5 years; Singapore, dressing completely without help (except laces, buttoning or zipping the back of dresses) at 54 months (90% age); CDC, putting on some clothes at 3 years.",
    noneRefs: ["aap-milestones-4-5y", "cps-childs-development", "se-1177-utveckling-4-5y", "hpb-health-booklet", "cdc-milestone-checklists"],
  },
  {
    id: "brushing", group: "skills", short: "Brushing teeth", title: "Brushing teeth without help",
    intro: "Brushing all their teeth on their own. Bodies also say to keep watching or helping for some years; those are advice, not ages for the skill.",
    rows: [
      { body: HPB, age: "69 months", kind: "p90", what: "Brushes all their teeth alone, including putting the toothpaste on the brush, without help or supervision (\"Brushes teeth, with no help\"). Its checklist for 4 to 6 years, printed p. 37.", refs: ["hpb-health-booklet"], points: [69], general: "hpb" },
      { body: NHS, age: "7 years and over", kind: "should", what: "Children aged 7 years and over should be able to brush their own teeth, but it says it is still a good idea to watch them to make sure they brush properly and for about 2 minutes.", refs: ["nhs-childrens-teeth"], points: [84] },
      { body: RCN, age: "By 8 years", kind: "most", what: "By 8 years the child can brush their teeth and do other daily hygiene tasks without help.", refs: ["rcn-development-6-8y"], points: [96] },
    ],
    none: "Not comparable: advice on how long to help or watch. The Better Health Channel says to let the child brush and floss unsupervised at 8 years; the American Academy of Pediatrics says children may need some help until between 7 and 10 years; KidsHealth says an adult should brush the child's teeth until about 8 years; 1177 says to help until 10 to 12 years.",
    noneRefs: ["bhc-teeth-development", "aap-losing-baby-teeth", "kidshealth-teeth-1-5", "se-1177-borsta-tander"],
  },
  {
    id: "hopping", group: "skills", short: "Hopping", title: "Hopping on one foot",
    intro: "Hopping on one foot. The American Academy of Pediatrics and the Welsh Government say \"hop\" without saying on one foot. Ages before 5 years are on the 2 to 5 years page and are named under the rows.",
    rows: [
      { body: CDC, age: "5 years", kind: "list", what: "\"Hops on one foot\". CDC's lists stop at 5 years.", refs: ["cdc-milestone-checklists"], points: [60], general: "cdc" },
      { body: SE, age: "5 to 6 years; 6 to 7 years", kind: "typ", what: "Hopping on one leg (\"Hoppar på ett ben\") is listed among what is common at 5 to 6 years and again at 6 to 7 years.", refs: ["se-1177-utveckling-5-6y", "se-1177-utveckling-6-7y"], range: [60, 84] },
      { body: WAL, age: "5 to 6 years", kind: "typ", what: "Between 5 and 6 years the child may be able to hop, dance, skip, jump with both feet, climb and walk steadily on low walls or beams.", refs: ["wales-child-5-7y"], range: [60, 72] },
      { body: AAP, age: "6 years", kind: "typ", what: "Children of 6 years can typically balance on one foot, hop and skip around. From its checklist for the 6-year check-up.", refs: ["aap-checkup-6y"], points: [72] },
      { body: RCN, age: "No age; seek advice at 6 to 8 years", kind: "seekonly", what: "Its pages for 5 to 6 and 6 to 8 years give no age for hopping.", refs: ["rcn-development-6-8y"], seek: "See the GP if at 6 to 8 years the child can't skip, hop or jump (its page on development at 6 to 8 years).", seekAt: [72, 96], undrawn: "no age for hopping" },
      { body: HSE, age: "Seek advice at 5 years", kind: "seekonly", what: "Its own age for hopping is before 5: by 4 years the child will be able to hop (it does not say on one foot). That age is on the 2 to 5 years page, not drawn here.", refs: ["hse-milestones-3-5y"], seek: "Contact the GP or public health nurse if by 5 years the child cannot hop 5 times on 1 leg, or cannot stand on 1 leg for 5 seconds (its list for 5 years).", seekAt: [60], undrawn: "its age for hopping is before 5" },
    ],
    none: "Before 5 years: Singapore's checklist for 4 to 6 years has hopping at least 2 times in a row on one foot without support at 53.5 months (90% age), printed p. 39.",
    noneRefs: ["hpb-health-booklet"],
  },
  {
    id: "skipping", group: "skills", short: "Skipping", title: "Skipping",
    intro: "Skipping along, a step and a hop on each foot in turn. Jumping rope is different, and fewer than three of these bodies give an age for it.",
    rows: [
      { body: RCN, age: "5 years", kind: "most", what: "At 5 years the child can skip.", refs: ["rcn-development-5-6y"], points: [60], seek: "See the GP if at 6 to 8 years the child can't skip, hop or jump (its page on development at 6 to 8 years).", seekAt: [72, 96] },
      { body: AAP, age: "6 years", kind: "typ", what: "Children of 6 years can typically balance on one foot, hop and skip around. From its checklist for the 6-year check-up.", refs: ["aap-checkup-6y"], points: [72] },
      { body: WAL, age: "5 to 6 years", kind: "typ", what: "Between 5 and 6 years the child may be able to hop, dance, skip, jump with both feet, climb and walk steadily on low walls or beams.", refs: ["wales-child-5-7y"], range: [60, 72] },
      { body: HSE, age: "By 5 years", kind: "most", what: "Most children reach its milestones for 5 years by then; its list says the child will be able to skip.", refs: ["hse-milestones-3-5y"], points: [60] },
    ],
    none: "",
  },
  {
    id: "catching", group: "skills", short: "Catching", title: "Catching a ball",
    intro: "Catching a thrown ball. Catching at younger ages is on the 2 to 5 years page.",
    rows: [
      { body: RCN, age: "5 years; 6 to 8 years", kind: "most", what: "At 5 years the child can catch a large ball; at 6 to 8 years it can probably catch small balls.", refs: ["rcn-development-5-6y", "rcn-development-6-8y"], points: [60], range: [72, 96] },
      { body: SE, age: "5 to 6 years; 6 to 7 years", kind: "typ", what: "5 to 6 years: the child can now, for example, jump rope, run, throw, bounce and catch a ball. 6 to 7 years: throwing, kicking and catching balls is listed as common.", refs: ["se-1177-utveckling-5-6y", "se-1177-utveckling-6-7y"], range: [60, 84] },
      { body: WAL, age: "5 to 6 years", kind: "typ", what: "Between 5 and 6 years the child may catch a ball with their hands rather than their arms.", refs: ["wales-child-5-7y"], range: [60, 72] },
    ],
    none: "",
  },
  {
    id: "speech-sounds", group: "skills", short: "Speech sounds", title: "Saying all the speech sounds",
    intro: "Being able to say every sound of English, including the ones that come last, such as \"th\". Other languages have other sounds. How well strangers can understand a younger child is on the 2 to 5 years page.",
    rows: [
      { body: RCN, age: "Around 7 to 8 years", kind: "most", what: "Most children learn the last sounds on its list (th, z and some groups of sounds such as thr and spr) at around 7 to 8 years. It says that at 6 to 7 years a stranger should understand almost everything the child says, with perhaps some errors in \"th\"; that is not drawn.", refs: ["rcn-speech-disorders"], range: [84, 96], seek: "Consider getting help if the child doesn't say words the way you'd expect for their age, makes so many mistakes that you can't understand them, or gets upset at not being understood." },
      { body: AHS, age: "6 to 7 years", kind: "most", what: "Between 6 and 7 years most children learn the last sound to develop, the quiet \"th\" in \"thumb\". It says that while children are learning new sounds they may not always use them correctly.", refs: ["ahs-speech-sounds"], range: [72, 84], seek: "Talk to the child's healthcare provider or a speech therapist if the child isn't making the sounds expected for their age." },
      { body: PHA, age: "Around 7 years", kind: "typ", what: "Many children cannot say all the speech sounds until around 7 years; \"r\" and \"th\" are the last to develop.", refs: ["pha-speak-clearly"], points: [84] },
      { body: KH, age: "3 to 8 years; most before 8", kind: "typ", what: "Its group of later sounds (such as r, l, s, sh and th) runs from 3 to 8 years, and it says most children use them earlier than 8.", refs: ["kidshealth-speech-sounds"], seek: "If you are concerned about the child's speech, talk to someone who knows the child well, such as their teacher or doctor.", undrawn: "range starts at 3 years; most before 8" },
      { body: HSE, age: "By 5 years, except \"r\"", kind: "most", what: "By 5 years most children will have developed all sounds apart from \"r\", its book says. Its web page on milestones says that by 5 years a child will use almost all speech sounds most of the time, and that \"r\" and \"th\" can still be tricky.", refs: ["hse-my-child-2-5", "hse-milestones-3-5y"], points: [60] },
    ],
    none: "Before 5 years: HSE's book says that by 4 years most children have all sounds apart from \"ch\", \"j\" and \"r\"; its web page says that by 4 years they still have difficulty with s, z, l, sh, ch, j, th and r. Not comparable: 1177 says some hard Swedish sounds, such as r and s, are often not quite right until 6 to 7 years.",
    noneRefs: ["hse-my-child-2-5", "hse-milestones-3-5y", "se-1177-utveckling-4-5y"],
  },
  {
    id: "traffic", group: "skills", short: "Traffic alone", title: "Coping with traffic alone",
    intro: "Walking, crossing roads or cycling near traffic without an adult. Most of these ages are advice on when not to let a child do it alone, not ages by which children can. Bodies also say it depends on the child, on practice and on the roads. The Parenting Advice Finder has their advice on teaching road safety.",
    rows: [
      { body: NZ, age: "8 years; 10 years for cycling", kind: "until", what: "A child under 8 years is not mature enough to cross the road alone. Children under 10 years should have an adult with them when cycling on the road or travelling on a school bus.", refs: ["healthnz-he7012"], points: [96, 120] },
      { body: AAP, age: "At least 10 years", kind: "until", what: "Most children are not ready to cross the street alone until they are at least 10 years old, or later, depending on whether you think they are ready.", refs: ["aap-pedestrian-safety"], points: [120] },
      { body: RCN, age: "10 years; 11 to 12 years", kind: "until", what: "Children under 10 years generally haven't yet developed the skills to manage roads and car parks safely on their own, and children need active adult supervision near roads until 11 to 12 years. It says being ready depends on development and on practice around real roads.", refs: ["rcn-going-out-independently", "rcn-pedestrian-safety"], range: [132, 144], points: [120] },
      { body: HSE, age: "12 years", kind: "until", what: "Children under 12 years should not cross the road alone, or cycle on their own in or near traffic.", refs: ["hse-playgrounds-roads"], points: [144] },
      { body: SE, age: "Around 12 years", kind: "typ", what: "At around 12 years children can usually be out walking or cycling in traffic, for example between home, school and activities if the traffic is fairly calm. Its page for 8 to 9 years says children do not yet fully manage traffic on their own; that is not drawn.", refs: ["se-1177-utveckling-10-12y", "se-1177-utveckling-8-9y"], points: [144] },
    ],
    none: "",
  },
  {
    id: "death", group: "thinking", short: "Death is permanent", title: "Understanding that death is permanent",
    intro: "Knowing that someone who has died will not come back. Bodies give this in their pages for bereaved families. Understanding what death is does not mean a child finds it easier to accept.",
    rows: [
      { body: AAP, age: "5 to 7 years", kind: "avg", what: "Children generally learn the concepts of death between 5 and 7 years on average, but still struggle to accept it after a loss. It says preschoolers typically see death as temporary.", refs: ["aap-understand-death"], range: [60, 84] },
      { body: NJI, age: "6 to 9 years", kind: "typ", what: "In its section for 6 to 9 years, children know that someone who is dead does not come back, but do not yet fully understand how and why people die. It says children of 2 to 6 years do not yet understand that the person will not come back; that is not drawn.", refs: ["nji-verlies-rouw"], range: [72, 108] },
      { body: HSE, age: "By 9 years", kind: "most", what: "By 9 years most children understand that death is forever and happens to all living things. It says children of 5 to 9 years have a limited understanding of death, and children of 2 to 4 years struggle with the idea of \"forever\"; those ages are not drawn. From a leaflet written with the Irish Hospice Foundation.", refs: ["hse-childrens-grief"], points: [108] },
    ],
    none: "Before 5 years: 1177 (Sweden) says a four-year-old can often take in that death is forever and that everyone dies, which is earlier than the ages above. No age in years: KidsHealth (New Zealand) says most preschoolers won't understand that death is permanent and that school-aged children gradually begin to, though some may still think it is temporary.",
    noneRefs: ["se-1177-utveckling-4-5y", "kidshealth-bereavement"],
  },
];

/** Every reference id these rows use, in order of first use. */
export function citationOrderSA(): string[] {
  const seen: string[] = [];
  for (const s of SECTIONS_SA) {
    for (const r of s.rows) for (const id of r.refs) if (!seen.includes(id)) seen.push(id);
    for (const id of s.noneRefs ?? []) if (!seen.includes(id)) seen.push(id);
  }
  return seen;
}
