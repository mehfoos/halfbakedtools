// The 2 to 5 years pages: each body's own age for each milestone, in its own row, with what that age means.
// Same rules as web/milestones.ts: every row was read from the owner's copy (references.json), rows are never merged,
// "what" is this site's paraphrase and a body's own short label is in double quotes. Ages are in months; the scale
// runs from 24 to 60 months. An age past 60 months is written in the row and not drawn.

import { KINDS as KINDS_0_2, type Kind, type Row, type Section, type Band, type Span, type Area, type SeekLine, SECTIONS, mergeSeek, rowInBand } from "./milestones.ts";

export const SPAN_2_5: Span = { from: 24, to: 60, label: "24 to 60 months" };

/** The labels, as on the first pages; CDC's and the age-band meanings are worded for these ages. */
export const KINDS_2_5: Record<Kind, { label: string; meaning: string }> = {
  ...KINDS_0_2,
  list: { label: "Checklist age", meaning: "The check-up age at which CDC lists the skill: CDC says its lists show what most children (75% or more) can do by each age. After 2 years its lists are for 30 months, 3, 4 and 5 years, so the age can be later than when most children do it." },
  most: { label: "Most can at this age", meaning: "What the body says most children can do at, or by, the stated age. No share is given." },
  typ: { label: "Typical", meaning: "An age or age band (for example 3 to 4 years) for which the body lists what is common or what many children do." },
  until: { label: "Not before", meaning: "An age before which the body says most children are not able to do it. It is not an age by which children can do it." },
  seekonly: { label: "Seek-advice age only", meaning: "The body gives no age for the thing itself; the diamonds mark the ages in its line on when to get help." },
};

export const AREAS_2_5: Record<Area, { title: string; blurb: string }> = {
  movement: { title: "Movement", blurb: "Jumping, pedalling a tricycle, standing on one foot, hopping, stairs and catching a ball." },
  hands: { title: "Hand skills", blurb: "Drawing a circle, a cross, a square and a person, and dressing." },
  speech: { title: "Speech and language", blurb: "Longer sentences, being understood and telling stories." },
  thinking: { title: "Thinking", blurb: "Naming colours and counting." },
  social: { title: "Social", blurb: "Pretend play and taking turns." },
  body: { title: "Body changes", blurb: "Staying dry in the day." },
};

const HSE_5 = "Contact the GP or public health nurse if, at 5 years, the child cannot hop 5 times on 1 leg, or cannot stand on 1 leg for 5 seconds.";

const HSE_45 = "or if, at 4 or 5 years, they cannot walk, run, climb, jump or use stairs confidently.";
const HSE_JUMP = `Contact the GP or public health nurse if, at 3 years, the child cannot run or jump; ${HSE_45}`;
const HSE_STAIRS = `Contact the GP or public health nurse if, at 3 years, the child cannot walk up and down stairs independently; ${HSE_45} Its list of possible problems at 3 years also includes falling a lot and having difficulty climbing stairs (its book My Child: 2 to 5 Years, printed p. 74).`;
/** HSE's book says "If you are concerned that your child is not developing, contact your public health nurse or GP", then lists. */
const book = (list: string, pages: string) => `Contact the public health nurse or GP if you are concerned; its list of possible problems ${list} (its book My Child: 2 to 5 Years, printed ${pages}).`;
const BOOK = "hse-my-child-2-5";

const HPB = "Health Promotion Board (Singapore)";
const CDC = "CDC (USA)";
const HSE = "HSE (Ireland)";
const AAP = "American Academy of Pediatrics";
const CPS = "Canadian Paediatric Society";
const SE = "1177 (Sweden)";
const NZ = "Health New Zealand";
const UNI = "UNICEF";
const PAST = "past 5 years, not drawn";

const AAP34 = "aap-milestones-3-4y";
const AAP45 = "aap-milestones-4-5y";

export const SECTIONS_2_5: Section[] = [
  {
    id: "jump", area: "movement", short: "Jumping", title: "Jumping with both feet",
    intro: "Jumping up off the ground with both feet at once, on the spot.",
    rows: [
      { body: CDC, age: "30 months", kind: "list", what: "Jumps off the ground with both feet.", refs: ["cdc-milestone-checklists"], points: [30], general: "cdc" },
      { body: HPB, age: "32.5 months", kind: "p90", what: "Jumps up with both feet off the floor at the same time, without holding on to any support (\"Jumps up\").", refs: ["hpb-health-booklet"], points: [32.5], general: "hpb" },
      { body: CPS, age: "3 years", kind: "most", what: "Jump in place.", refs: ["cps-childs-development"], points: [36], general: "cps" },
      { body: SE, age: "2 to 3 years; 3 to 4 years", kind: "typ", what: "2 to 3 years: jumps with both feet on the spot, most common closer to 3. 3 to 4 years: listed again, and many can jump with both feet on the spot.", refs: ["se-1177-utveckling-2-3y", "se-1177-utveckling-3-4y"], range: [24, 48] },
      { body: HSE, age: "24 months", kind: "avg", what: "Its page for 1 to 2 years says the toddler will be able to jump at 24 months. It does not say with both feet or on the spot. Its book lists jumping forward several times without falling at 4 to 5 years (printed p. 63); that is not drawn.", refs: ["hse-milestones-1-2y", "hse-milestones-3-5y", BOOK], points: [24], seek: HSE_JUMP, general: "hse", seekRefs: ["hse-milestones-3-5y"], seekAt: [36, 48, 60] },
    ],
    none: "Seek-advice line only: the American Academy of Pediatrics lists \"cannot jump in place\" among signs to raise for 3 to 4 years, and gives no age for the skill itself.",
    noneRefs: [AAP34],
  },
  {
    id: "tricycle", area: "movement", short: "Tricycle", title: "Pedalling a tricycle",
    intro: "Riding a tricycle by pushing the pedals.",
    rows: [
      { body: HPB, age: "41.5 months", kind: "p90", what: "Can pedal a tricycle (\"Pedals tricycle\"). The same item is on its checklists for 24 to 36 months and for 4 to 6 years.", refs: ["hpb-health-booklet"], points: [41.5], general: "hpb" },
      { body: HSE, age: "By 3 years", kind: "most", what: "Will be able to pedal a tricycle.", refs: ["hse-milestones-3-5y", BOOK], points: [36], seek: book("at 4 years includes not being able to ride a tricycle", "p. 74"), general: "hse", seekRefs: [BOOK], seekAt: [48] },
      { body: AAP, age: "3 to 4 years", kind: "typ", what: "Pedals tricycle. It lists \"cannot ride a tricycle\" among signs to raise with the paediatrician for this age band.", refs: [AAP34], range: [36, 48] },
      { body: SE, age: "2 to 3 years; 3 to 4 years", kind: "typ", what: "2 to 3 years: many begin to learn to ride a tricycle. 3 to 4 years: many can ride a tricycle.", refs: ["se-1177-utveckling-2-3y", "se-1177-utveckling-3-4y"], range: [24, 48] },
    ],
    none: "No age found: CDC, the Canadian Paediatric Society.",
  },
  {
    id: "one-foot", area: "movement", short: "One foot", title: "Standing on one foot",
    intro: "Balancing on one foot without holding on. Bodies give different lengths of time; each row says which.",
    rows: [
      { body: HPB, age: "37 months; 46 to 47 months; 57 months", kind: "p90", what: "37 months: balances on each foot without support for at least 1 second. 46 to 47 months: on one foot (either foot) for at least 2 seconds. 57 months: for at least 5 seconds.", refs: ["hpb-health-booklet"], points: [37, 57], range: [46, 47], general: "hpb" },
      { body: HSE, age: "By 4 years", kind: "most", what: "Will be able to balance on each foot for 3 seconds.", refs: ["hse-milestones-3-5y"], points: [48], seek: HSE_5, general: "hse", seekAt: [60] },
      { body: AAP, age: "3 to 4 years; 4 to 5 years", kind: "typ", what: "3 to 4 years: hops and stands on one foot up to 5 seconds. 4 to 5 years: stands on one foot for 10 seconds or longer.", refs: [AAP34, AAP45], range: [36, 60] },
      { body: CPS, age: "4 years", kind: "most", what: "Hop and stand on 1 foot for up to 4 seconds.", refs: ["cps-childs-development"], points: [48], general: "cps" },
      { body: SE, age: "2 to 3 years; 3 to 4 years; 4 to 5 years", kind: "typ", what: "2 to 3 years: children learn to stand on one leg, among other movements. 3 to 4 years: many can stand on one leg for a little while. 4 to 5 years: stands on one leg for a few seconds.", refs: ["se-1177-utveckling-2-3y", "se-1177-utveckling-3-4y", "se-1177-utveckling-4-5y"], range: [24, 60] },
    ],
    none: "No age found: CDC.",
  },
  {
    id: "hop", area: "movement", short: "Hopping", title: "Hopping on one foot",
    intro: "Hopping on one foot, without holding on.",
    rows: [
      { body: CDC, age: "5 years", kind: "list", what: "Hops on one foot.", refs: ["cdc-milestone-checklists"], points: [60], general: "cdc" },
      { body: HPB, age: "53.5 months", kind: "p90", what: "Hops at least 2 times in a row on one foot without any support (\"Hops\").", refs: ["hpb-health-booklet"], points: [53.5], general: "hpb" },
      { body: HSE, age: "By 4 years", kind: "most", what: "Will be able to hop. It does not say on one foot.", refs: ["hse-milestones-3-5y"], points: [48], seek: HSE_5, general: "hse", seekAt: [60] },
      { body: AAP, age: "3 to 4 years; 4 to 5 years", kind: "typ", what: "3 to 4 years: hops and stands on one foot up to 5 seconds. 4 to 5 years: may be able to hop on one foot.", refs: [AAP34, AAP45], range: [36, 60] },
      { body: CPS, age: "4 years", kind: "most", what: "Hop and stand on 1 foot for up to 4 seconds.", refs: ["cps-childs-development"], points: [48], general: "cps" },
    ],
    none: "Not comparable: 1177 says that at 4 to 5 years it is common to hop and skip, without saying on one foot.",
    noneRefs: ["se-1177-utveckling-4-5y"],
  },
  {
    id: "stairs", area: "movement", short: "Stairs", title: "Stairs, one foot per step",
    intro: "Going up or down stairs with one foot on each step, alternating feet. Climbing stairs with both feet on each step comes earlier and is not shown.",
    rows: [
      { body: HPB, age: "43 to 44 months", kind: "p90", what: "Walks up and down steps with alternating feet without using the railing.", refs: ["hpb-health-booklet"], range: [43, 44], general: "hpb" },
      { body: CPS, age: "3 years", kind: "most", what: "Walk up and down stairs, alternating feet (one foot per stair).", refs: ["cps-childs-development"], points: [36], general: "cps" },
      { body: AAP, age: "4 to 5 years", kind: "typ", what: "Climbs stairs alternating feet without support.", refs: [AAP45], range: [48, 60] },
      { body: HSE, age: "3 to 5 years", kind: "avg", what: "Its book lists, for 3 to 5 years, that the child may walk up and down the stairs one foot for each step without help (printed p. 63); it calls its ages averages. Its page says most children walk upstairs by 3 years, without saying one foot per step; that is not drawn.", refs: [BOOK, "hse-milestones-3-5y"], range: [36, 60], seek: HSE_STAIRS, general: "hse", seekRefs: ["hse-milestones-3-5y", BOOK], seekAt: [36, 48, 60] },
    ],
    none: "Not comparable: the American Academy of Pediatrics (3 to 4 years, goes up and down stairs without support) and 1177 (3 to 4 years, without holding on) do not say one foot per step. 1177's 2 to 3 years page says children first use both feet on each step and eventually one foot at a time, without saying by when.",
    noneRefs: [AAP34, "se-1177-utveckling-2-3y", "se-1177-utveckling-3-4y"],
  },
  {
    id: "catch", area: "movement", short: "Catching", title: "Catching a ball",
    intro: "Catching a large or bounced ball. Each row says which.",
    rows: [
      { body: CDC, age: "4 years", kind: "list", what: "Catches a large ball most of the time.", refs: ["cdc-milestone-checklists"], points: [48], general: "cdc" },
      { body: AAP, age: "3 to 4 years", kind: "typ", what: "Catches a bounced ball most of the time.", refs: [AAP34], range: [36, 48] },
      { body: CPS, age: "4 years", kind: "most", what: "Catch a bouncing ball.", refs: ["cps-childs-development"], points: [48], general: "cps" },
      { body: HSE, age: "3 to 5 years", kind: "avg", what: "Its book lists, for 3 to 5 years, that the child may catch a large bouncing ball most of the time (printed p. 63); it calls its ages averages.", refs: [BOOK, "hse-milestones-3-5y"], range: [36, 60], seek: "Contact the GP or public health nurse if the child cannot catch, throw or kick a ball at 4 years.", general: "hse", seekRefs: ["hse-milestones-3-5y"], seekAt: [48] },
    ],
    none: "Not comparable: 1177 says that at 3 to 4 years many children like to kick a ball but find catching it hard.",
    noneRefs: ["se-1177-utveckling-3-4y"],
  },
  {
    id: "circle", area: "hands", short: "Circle", title: "Drawing a circle",
    intro: "Drawing or copying a closed circle. Some bodies say the child copies one they are shown.",
    rows: [
      { body: CDC, age: "3 years", kind: "list", what: "Draws a circle when you show them how (listed under learning and thinking).", refs: ["cdc-milestone-checklists"], points: [36], general: "cdc" },
      { body: HPB, age: "47 months", kind: "p90", what: "When shown a picture of a circle, draws a figure approximating a circle that is closed or very nearly closed (\"Copies a circle\").", refs: ["hpb-health-booklet"], points: [47], general: "hpb" },
      { body: HSE, age: "By 3 years", kind: "most", what: "Will be able to draw a circle.", refs: ["hse-milestones-3-5y", BOOK], points: [36], seek: book("at 3 years, and again at 4 years, includes not being able to copy a circle", "p. 74"), general: "hse", seekRefs: [BOOK], seekAt: [36, 48] },
      { body: AAP, age: "3 to 4 years", kind: "typ", what: "Draws circles and squares. It lists \"cannot copy a circle\" among signs to raise for this age band.", refs: [AAP34], range: [36, 48] },
      { body: CPS, age: "4 years", kind: "most", what: "Draw circles and squares. At 3 years it lists making up-and-down, side-to-side and circular lines with a pencil or crayon.", refs: ["cps-childs-development"], points: [48], general: "cps" },
      { body: SE, age: "2 to 3 years; 3 to 4 years", kind: "typ", what: "2 to 3 years: children can often draw circles. 3 to 4 years: draws circles, squares and simple figures of a person.", refs: ["se-1177-utveckling-2-3y", "se-1177-utveckling-3-4y"], range: [24, 48] },
      { body: UNI, age: "2 years", kind: "undef", what: "Makes or copies straight lines and circles.", refs: ["unicef-milestones-2y"], points: [24] },
    ],
    none: "",
  },
  {
    id: "cross", area: "hands", short: "Cross", title: "Drawing a cross",
    intro: "Drawing two lines that cross.",
    rows: [
      { body: HPB, age: "50 months", kind: "p90", what: "When shown a picture of a cross, draws two lines, not necessarily straight, that intersect at any point (\"Copies a cross\").", refs: ["hpb-health-booklet"], points: [50], general: "hpb" },
      { body: HSE, age: "By 4 years", kind: "most", what: "Will be able to draw a cross.", refs: ["hse-milestones-3-5y"], points: [48], general: "hse" },
      { body: SE, age: "4 to 5 years", kind: "typ", what: "Draws a cross with a clear shape.", refs: ["se-1177-utveckling-4-5y"], range: [48, 60] },
    ],
    none: "No age found: CDC, the American Academy of Pediatrics, the Canadian Paediatric Society.",
  },
  {
    id: "square", area: "hands", short: "Square", title: "Drawing a square",
    intro: "Drawing or copying a square with corners.",
    rows: [
      { body: HPB, age: "56 months", kind: "p90", what: "When shown a picture of a square, draws a figure with straight lines and 4 square corners (\"Copies a square\").", refs: ["hpb-health-booklet"], points: [56], general: "hpb" },
      { body: HSE, age: "By 4 years", kind: "most", what: "Will be able to copy a square using a crayon.", refs: ["hse-milestones-3-5y"], points: [48], general: "hse" },
      { body: AAP, age: "3 to 4 years", kind: "typ", what: "Copies square shapes; draws circles and squares.", refs: [AAP34], range: [36, 48] },
      { body: CPS, age: "4 years", kind: "most", what: "Draw circles and squares.", refs: ["cps-childs-development"], points: [48], general: "cps" },
      { body: SE, age: "3 to 4 years", kind: "typ", what: "Draws circles, squares and simple figures of a person.", refs: ["se-1177-utveckling-3-4y"], range: [36, 48] },
    ],
    none: "No age found: CDC.",
  },
  {
    id: "person", area: "hands", short: "Drawing a person", title: "Drawing a person",
    intro: "Drawing a person with recognisable body parts. Bodies count the parts differently; each row says how many.",
    rows: [
      { body: CDC, age: "4 years", kind: "list", what: "Draws a person with three or more body parts (listed under learning and thinking).", refs: ["cdc-milestone-checklists"], points: [48], general: "cdc" },
      { body: HPB, age: "57.5 months; 62.5 months", kind: "p90", what: "When asked to draw a boy or a girl, draws at least 3 parts (57.5 months) or 6 parts (62.5 months) (\"Draws person\"). The 62.5 month age is past 5 years and is not drawn.", refs: ["hpb-health-booklet"], points: [57.5], general: "hpb" },
      { body: HSE, age: "By 3, 4 and 5 years", kind: "most", what: "By 3 years: draws a person's head. By 4 years: draws a person in 3 parts. By 5 years: draws a person with 6 body parts.", refs: ["hse-milestones-3-5y"], points: [36, 48, 60], general: "hse" },
      { body: AAP, age: "3 to 4 years; 4 to 5 years", kind: "typ", what: "3 to 4 years: draws a person with head and one other body part. 4 to 5 years: draws a person with at least three body parts.", refs: [AAP34, AAP45], range: [36, 60] },
      { body: CPS, age: "4 years", kind: "most", what: "Draw a person with 2 to 4 body parts.", refs: ["cps-childs-development"], points: [48], general: "cps" },
      { body: SE, age: "3 to 4 years; 4 and 5 years", kind: "typ", what: "3 to 4 years: draws a person with head, arms and legs (a \"head-footer\", with legs joined to the head). It also says that at 4 years most children can draw one, and at 5 years usually add more details.", refs: ["se-1177-utveckling-3-4y", "se-1177-utveckling-4-5y"], range: [36, 48], points: [48, 60] },
    ],
    none: "",
  },
  {
    id: "dressing", area: "hands", short: "Dressing", title: "Dressing and undressing",
    intro: "Taking clothes off and putting them on without help. Taking off comes first; doing buttons, laces and zips comes later. Each row says which.",
    rows: [
      { body: CDC, age: "30 months; 3 years", kind: "list", what: "30 months: takes some clothes off by themselves, like loose trousers or an open jacket. 3 years: puts on some clothes by themselves, like loose trousers or a jacket.", refs: ["cdc-milestone-checklists"], points: [30, 36], general: "cdc" },
      { body: HPB, age: "24 months; 34 months; 54 months", kind: "p90", what: "24 months: completely removes any of their own clothing, such as a shirt, shoes or trousers. 34 months: puts on any of their own clothing, like underpants, socks or shoes. 54 months: dresses completely and correctly without help, except tying laces, buttoning or zipping the back of dresses.", refs: ["hpb-health-booklet"], points: [24, 34, 54], general: "hpb" },
      { body: AAP, age: "3 to 4 years; 4 to 5 years", kind: "typ", what: "3 to 4 years: dresses and undresses self (coat, jacket, shirt); it lists resisting dressing among signs to raise. 4 to 5 years: dresses and undresses without assistance; it lists trouble taking off clothing among signs to raise.", refs: [AAP34, AAP45], range: [36, 60] },
      { body: CPS, age: "4 years", kind: "most", what: "Dress and undress.", refs: ["cps-childs-development"], points: [48], general: "cps" },
      { body: SE, age: "3 to 4 years; 4 to 5 years", kind: "typ", what: "3 to 4 years: dresses and undresses themselves; most can dress themselves in clothes that are easy to put on, but need help to tie shoes. 4 to 5 years: dresses and undresses in clothes without small, fiddly buttons.", refs: ["se-1177-utveckling-3-4y", "se-1177-utveckling-4-5y"], range: [36, 60] },
      { body: HSE, age: "20 months", kind: "avg", what: "Its page for 1 to 2 years says the toddler will be able to take off clothes at 20 months; that is before 2 years, so it is not drawn. No age was found for putting clothes on. Its book says most active toddlers can take off their clothes, shoes and socks (printed p. 38). \"Dress up\" in the 4 years list on its page for 3 to 5 years is about dressing-up play.", refs: ["hse-milestones-1-2y", BOOK, "hse-milestones-3-5y"], seek: book("at 3 years includes having no interest in being toilet trained or in dressing themselves, and at 5 years having trouble taking off their clothes", "pp. 74 and 75"), seekRefs: [BOOK], seekAt: [36, 60], undrawn: "before 2 years, not drawn" },
    ],
    none: "",
  },
  {
    id: "sentences", area: "speech", short: "Sentences", title: "Speaking in longer sentences",
    intro: "Sentences of three or more words. Joining two words comes earlier and is on the birth to 2 years page; one age there is past 2 years: Singapore says 90% of its children do it by 27 months.",
    rows: [
      { body: CDC, age: "4 years", kind: "list", what: "Says sentences with four or more words.", refs: ["cdc-milestone-checklists"], points: [48], general: "cdc" },
      { body: HSE, age: "By 3 years; by 4 years", kind: "most", what: "By 3 years: may use 4 to 5 word sentences. By 4 years: may use longer sentences.", refs: ["hse-milestones-3-5y", BOOK], points: [36, 48], seek: book("at 4 years includes not using sentences of more than 3 words", "p. 74"), general: "hse", seekRefs: [BOOK], seekAt: [48] },
      { body: AAP, age: "2 years; 3 to 4 years; 4 to 5 years", kind: "typ", what: "By 2 years: uses two- to four-word sentences. 3 to 4 years: uses 3-word sentences; it lists not using sentences of more than three words among signs to raise. 4 to 5 years: uses four-word sentences.", refs: ["aap-milestones-2y", AAP34, AAP45], points: [24], range: [36, 60] },
      { body: CPS, age: "3 years", kind: "most", what: "Speak in sentences and ask a lot of questions. It does not say how many words.", refs: ["cps-childs-development"], points: [36], general: "cps" },
      { body: SE, age: "2 to 3 years; 3 to 4 years; 4 to 5 years", kind: "typ", what: "2 to 3 years: uses sentences of three to six words, and nearing 3 often sentences of up to seven words. 3 to 4 years: speaks in whole sentences of three to six words. 4 to 5 years: uses at least four words in a sentence, but usually more.", refs: ["se-1177-utveckling-2-3y", "se-1177-utveckling-3-4y", "se-1177-utveckling-4-5y"], range: [24, 60] },
      { body: UNI, age: "2 years", kind: "undef", what: "Says short sentences with two to four words.", refs: ["unicef-milestones-2y"], points: [24] },
    ],
    none: "Not counted: Health New Zealand's speech table lists \"uses 4 or more words per sentence\" at 4 years without its mark for a skill most children achieve. Singapore's 48 month item is a sentence joined with words like \"and\" or \"because\", a different skill.",
    noneRefs: ["healthnz-he7012", "hpb-health-booklet"],
  },
  {
    id: "understood", area: "speech", short: "Being understood", title: "Being understood by people outside the family",
    intro: "Speaking clearly enough for people who do not know the child well to understand. Some sounds can still be hard until 5 years or later.",
    rows: [
      { body: CDC, age: "3 years", kind: "list", what: "Talks well enough for others to understand, most of the time.", refs: ["cdc-milestone-checklists"], points: [36], general: "cdc" },
      { body: HSE, age: "By 4 years; by 5 years", kind: "most", what: "By 4 years: speech will be easy for others to understand. By 5 years: may be easy to understand almost all of the time face to face, though harder on the phone or facing away.", refs: ["hse-milestones-3-5y", BOOK], points: [48, 60], seek: book("at 3 years includes constantly drooling or having very unclear speech", "p. 74"), general: "hse", seekRefs: [BOOK], seekAt: [36] },
      { body: AAP, age: "3 to 4 years; 4 to 5 years", kind: "typ", what: "3 to 4 years: uses words that are 75% understandable by strangers. 4 to 5 years: words that are 100% understandable by strangers.", refs: [AAP34, AAP45], range: [36, 60] },
      { body: SE, age: "3 to 4 years; 4 to 5 years", kind: "typ", what: "3 to 4 years: speaks so clearly that people they do not know also understand. 4 to 5 years: what the child says can be understood completely. At 2 to 3 years, it says, the family understands most of what the child says.", refs: ["se-1177-utveckling-3-4y", "se-1177-utveckling-4-5y"], range: [36, 60] },
      { body: NZ, age: "5 years", kind: "most", what: "Its speech and language table marks \"speaks clearly and fluently and is easy to understand\" at 5 years as a skill most children achieve by then. It also marks \"family can understand them\" at 3 years, and lists \"most people can understand them\" at 4 years without the mark. Its 2 to 3 years check (printed p. 101) asks whether by 2½ years the child uses many words that people outside the family can understand, and by 3 years speaks clearly so that everyone can understand.", refs: ["healthnz-he7012"], points: [60], general: "nz-table" },
    ],
    none: "No age found: the Canadian Paediatric Society.",
  },
  {
    id: "stories", area: "speech", short: "Stories", title: "Telling stories",
    intro: "Telling a story, made up or about something that happened. Stories get longer and clearer with age; each row says what the body expects.",
    rows: [
      { body: CDC, age: "5 years", kind: "list", what: "Tells a story they heard or made up with at least two events.", refs: ["cdc-milestone-checklists"], points: [60], general: "cdc" },
      { body: HSE, age: "By 3 years; by 5 years", kind: "most", what: "By 3 years: may have conversations and tell stories, which will not always make sense. By 5 years: may enjoy telling short stories with a beginning, middle and end that mostly make sense.", refs: ["hse-milestones-3-5y"], points: [36, 60], general: "hse" },
      { body: AAP, age: "3 to 4 years; 4 to 5 years", kind: "typ", what: "3 to 4 years: tells stories. 4 to 5 years: tells longer stories.", refs: [AAP34, AAP45], range: [36, 60] },
      { body: CPS, age: "4 years", kind: "most", what: "Make up and tell simple stories.", refs: ["cps-childs-development"], points: [48], general: "cps" },
      { body: SE, age: "3 to 4 years; 4 to 5 years", kind: "typ", what: "3 to 4 years: can tell short stories. 4 to 5 years: likes to tell their own stories.", refs: ["se-1177-utveckling-3-4y", "se-1177-utveckling-4-5y"], range: [36, 60] },
      { body: NZ, age: "Around 4 to 5 years", kind: "check", what: "Its B4 School Check asks whether the child tells a long, clear story about things they have done (printed p. 107). The book gives the age, around 4 to 5 years, for the vision and hearing screening done as part of that check (printed p. 14). Its speech table lists telling stories at 5 years without its mark for a skill most children achieve.", refs: ["healthnz-he7012"], range: [48, 60], general: "nz-check" },
    ],
    none: "",
  },
  {
    id: "colours", area: "thinking", short: "Colours", title: "Naming colours",
    intro: "Naming colours correctly. Bodies differ in how many; each row says.",
    rows: [
      { body: CDC, age: "30 months; 4 years", kind: "list", what: "30 months: shows they know at least one colour, like pointing to a red crayon when asked which one is red. 4 years: names a few colours of items.", refs: ["cdc-milestone-checklists"], points: [30, 48], general: "cdc" },
      { body: HPB, age: "63.5 months", kind: "p90", what: "When shown red, blue, green and yellow blocks one at a time, names at least 3 colours correctly (\"Names 3 colours\"). Past 5 years, so not drawn.", refs: ["hpb-health-booklet"], general: "hpb", undrawn: PAST },
      { body: HSE, age: "By 4 years", kind: "most", what: "Can name some colours.", refs: ["hse-milestones-3-5y"], points: [48], general: "hse" },
      { body: AAP, age: "3 to 4 years; 4 to 5 years", kind: "typ", what: "3 to 4 years: correctly names some colours. 4 to 5 years: correctly names at least four colours.", refs: [AAP34, AAP45], range: [36, 60] },
      { body: CPS, age: "3 years", kind: "most", what: "Name body parts and colours.", refs: ["cps-childs-development"], points: [36], general: "cps" },
      { body: SE, age: "3 to 4 years; 4 to 5 years", kind: "typ", what: "3 to 4 years: recognises and can name the most common colours. 4 to 5 years: can tell apart and name at least four colours.", refs: ["se-1177-utveckling-3-4y", "se-1177-utveckling-4-5y"], range: [36, 60] },
      { body: NZ, age: "4 years; 5 years", kind: "most", what: "Its speech and language table marks these as skills most children achieve by the age shown. 4 years: can name at least 1 colour. 5 years: can name at least 4 colours.", refs: ["healthnz-he7012"], points: [48, 60], general: "nz-table" },
    ],
    none: "Not comparable: sorting things by colour (the American Academy of Pediatrics and UNICEF at 2 years, the Canadian Paediatric Society at 3 years, 1177 at 2 to 3 years) is not naming colours.",
    noneRefs: ["aap-milestones-2y", "unicef-milestones-2y", "cps-childs-development", "se-1177-utveckling-2-3y"],
  },
  {
    id: "counting", area: "thinking", short: "Counting", title: "Counting",
    intro: "Counting objects or saying numbers in order. Saying numbers by rote and counting objects are different steps; each row says which.",
    rows: [
      { body: CDC, age: "5 years", kind: "list", what: "Counts to 10.", refs: ["cdc-milestone-checklists"], points: [60], general: "cdc" },
      { body: HPB, age: "52 months; 64 months", kind: "p90", what: "52 months: counts from 1 to 10 in the right order (\"Rote counts to 10\"). 64 months: places and counts 3, 1 and 5 blocks when asked (\"Places and counts\"); past 5 years, so not drawn.", refs: ["hpb-health-booklet"], points: [52], general: "hpb" },
      { body: HSE, age: "By 5 years", kind: "most", what: "Will know numbers from 1 to 10.", refs: ["hse-milestones-3-5y"], points: [60], general: "hse" },
      { body: AAP, age: "3 to 4 years; 4 to 5 years", kind: "typ", what: "3 to 4 years: understands the concept of counting and may know a few numbers. 4 to 5 years: can count 10 or more objects.", refs: [AAP34, AAP45], range: [36, 60] },
      { body: CPS, age: "4 years", kind: "most", what: "Understand counting.", refs: ["cps-childs-development"], points: [48], general: "cps" },
      { body: SE, age: "3 to 4 years; 4 to 5 years", kind: "typ", what: "3 to 4 years: counts two to three objects, and often many more. 4 to 5 years: can count ten blocks on a table.", refs: ["se-1177-utveckling-3-4y", "se-1177-utveckling-4-5y"], range: [36, 60] },
    ],
    none: "",
  },
  {
    id: "pretend", area: "social", short: "Pretend play", title: "Pretend play",
    intro: "Playing make-believe: using one thing as another, or pretending to be someone else. It begins before 2 years and grows richer; Health New Zealand's speech table marks \"shows pretend play, particularly using one object as another\" as a skill most children achieve by 18 months.",
    rows: [
      { body: CDC, age: "30 months; 4 years", kind: "list", what: "30 months: uses things to pretend, like feeding a block to a doll as if it were food. 4 years: pretends to be something else during play, such as a teacher, superhero or dog.", refs: ["cdc-milestone-checklists"], points: [30, 48], general: "cdc" },
      { body: HPB, age: "24.5 months", kind: "p90", what: "Plays imaginatively, like playing with a doll and pretending to comb its hair (\"Combs doll's hair\").", refs: ["hpb-health-booklet"], points: [24.5], general: "hpb" },
      { body: HSE, age: "By 3, 4 and 5 years", kind: "most", what: "By 3 years: may play pretend. By 4 years: can pretend play. By 5 years: uses make-believe and dress-up when playing.", refs: ["hse-milestones-3-5y", BOOK], points: [36, 48, 60], seek: book("at 3 years, and again at 4 years, includes not taking part in pretend play", "p. 74"), general: "hse", seekRefs: [BOOK], seekAt: [36, 48] },
      { body: AAP, age: "2 years; 3 to 4 years; 4 to 5 years", kind: "typ", what: "By 2 years: begins make-believe play. 3 to 4 years: engages in imaginative play and is increasingly inventive in fantasy play; it lists not engaging in fantasy play among signs to raise. 4 to 5 years: engages in well-developed imaginative play; it lists rarely using fantasy or imitation in play among signs to raise.", refs: ["aap-milestones-2y", AAP34, AAP45], points: [24], range: [36, 60] },
      { body: CPS, age: "24 months; 3 years; 4 years", kind: "most", what: "24 months: begin make-believe play. 3 years: include animals, dolls and people in make-believe play. 4 years: play \"Mom\" or \"Dad\" and enjoy fantasy play.", refs: ["cps-childs-development"], points: [24, 36, 48], general: "cps" },
      { body: SE, age: "2 to 3 years; 3 to 4 years; 4 to 5 years", kind: "typ", what: "2 to 3 years: plays pretend games with dolls, animals and people. 3 to 4 years: role play is common. 4 to 5 years: four-year-olds play a lot of make-believe, and can play imaginative pretend and role games with other children.", refs: ["se-1177-utveckling-2-3y", "se-1177-utveckling-3-4y", "se-1177-utveckling-4-5y"], range: [24, 60] },
      { body: UNI, age: "2 years", kind: "undef", what: "Plays simple make-believe games.", refs: ["unicef-milestones-2y"], points: [24] },
    ],
    none: "",
  },
  {
    id: "turns", area: "social", short: "Taking turns", title: "Taking turns",
    intro: "Taking turns and following simple rules when playing with other children.",
    rows: [
      { body: CDC, age: "5 years", kind: "list", what: "Follows rules or takes turns when playing games with other children.", refs: ["cdc-milestone-checklists"], points: [60], general: "cdc" },
      { body: HSE, age: "By 4 years; by 5 years", kind: "most", what: "By 4 years: may share and take turns when playing with other children, and can take turns in games with simple rules. By 5 years: gets better at taking turns and sharing, but still needs encouragement from time to time.", refs: ["hse-milestones-3-5y"], points: [48, 60], general: "hse" },
      { body: CPS, age: "3 years", kind: "most", what: "Begin to take turns.", refs: ["cps-childs-development"], points: [36], general: "cps" },
      { body: SE, age: "4 to 5 years", kind: "typ", what: "Can cooperate, compromise and wait for their turn better than before.", refs: ["se-1177-utveckling-4-5y"], range: [48, 60] },
    ],
    none: "Not comparable: the American Academy of Pediatrics says at 3 to 4 years that children cooperate with other children and share. Seek-advice line only: Singapore's 4 to 6 years checklist asks parents to tell the doctor if the child is unable to sit through, follow instructions and take turns when playing.",
    noneRefs: [AAP34, "hpb-health-booklet"],
  },
  {
    id: "dry-day", area: "body", short: "Dry in the day", title: "Staying dry in the day",
    intro: "Using the potty or toilet and staying dry in the daytime. Bodies describe it differently (dry most days, reliably dry, toilet trained); each row says which. Ages at which a child may be ready to start are not ages for being dry; they are named under the rows. Staying dry at night is on the 5 to 12 years page, and how to do toilet training is in the Parenting Advice Finder.",
    rows: [
      { body: "NHS 111 Wales", age: "By 3 years; by 4 years", kind: "most", what: "By 3 years, 9 out of 10 children are dry most days, with the odd accident. By 4 years, most are reliably dry in the day. It says some are dry in the day by 2 years, which it calls quite early; that is not drawn. The page is adapted from an NHS page and dated 2021.", refs: ["nhs111wales-potty"], points: [36, 48] },
      { body: AAP, age: "By 4 years", kind: "most", what: "Most children in the United States are bowel and bladder trained by 4 years. It says children generally show signs of bladder and bowel control between 18 and 24 months; that is not drawn. Its milestones for 3 to 4 years include going into the bathroom and urinating by themselves, and those for 4 to 5 years include usually looking after their own toilet needs.", refs: ["aap-toilet-right-age", AAP34, AAP45], points: [48] },
      { body: CDC, age: "2 to 3 years", kind: "until", what: "Most children are not successful at toilet training until 2 to 3 years. This is a tip for parents beside its lists for 18 months and 2 years, not one of its milestones.", refs: ["cdc-milestone-checklists"], range: [24, 36] },
      { body: SE, age: "Around 3 years", kind: "typ", what: "Many children stop using nappies at around 3 years. Those who have can often go to the potty or toilet themselves but still need help with wiping and washing hands.", refs: ["se-1177-utveckling-3-4y", "se-1177-pottan"], points: [36], seek: "Contact the child health centre for advice if, for example, the child wets in the day or at night at 5 years, or is older than 4 years and soils.", seekAt: [48, 60] },
      { body: HSE, age: "No age; seek advice at 3 and 5 years", kind: "seekonly", what: "It gives ages for being ready to start, not for being dry.", refs: ["hse-my-child-2-5"], seek: "Contact the public health nurse or GP if you are concerned; its list of possible problems at 3 years includes having no interest in being toilet trained or in dressing themselves, and its list at 5 years includes having trouble using the toilet (its book My Child: 2 to 5 Years, printed pp. 74 and 75).", seekAt: [36, 60], undrawn: "no age for being dry" },
      { body: CPS, age: "No age; seek advice at 4 years", kind: "seekonly", what: "It gives an age for starting, not for being dry: most start between 2 and 4 years.", refs: ["cps-toilet-learning"], seek: "Talk to the doctor if the child is not using the toilet by 4 years, or used it well for 6 months or more and now seems to be slipping back.", seekAt: [48], undrawn: "no age for being dry" },
      { body: "Raising Children Network (Australia)", age: "No age; a concern after 5 years", kind: "seekonly", what: "It gives an age for being ready to start, not for being dry.", refs: ["rcn-toilet-training"], seek: "Daytime wetting is a concern only if it happens regularly in children older than 5 years. Check with the GP or child and family health nurse if you are concerned about how toilet training is going.", seekAt: [60], undrawn: "no age for being dry" },
    ],
    none: "Ages for starting, which are not comparable: NHS Best Start in Life says almost all children can be potty trained between 18 months and 2 and a half years, in its advice on when to start; 1177, many are ready to stop using nappies at 2 to 3 years; HSE, usually between one and a half and 3 years on its website and between 2 and 3 in its book; the Raising Children Network and KidsHealth (New Zealand), from around 2 years, some earlier; Health New Zealand, between about 20 months and about 3 years. No item: the checklists of Singapore and the milestone table of the Canadian Paediatric Society.",
    noneRefs: ["nhs-potty-training", "se-1177-utveckling-2-3y", "hse-toilet-training-when", "hse-my-child-2-5", "rcn-toilet-training", "kidshealth-toilet-training", "healthnz-he7012"],
  },
];

/** HSE's dated lines on its page for 3 to 5 years about things that are not one of the milestones above. With the lines on
 *  the rows and its general line, every reason on that page is shown. */
export interface ListedLine extends SeekLine { seekAt: number[] }
export const LISTED_2_5: ListedLine[] = [
  { names: ["Communicating"], body: HSE, seek: "Contact the GP or public health nurse if the child cannot communicate their needs at 3, 4 or 5 years.", seekAt: [36, 48, 60], refs: ["hse-milestones-3-5y"] },
  { names: ["Following instructions"], body: HSE, seek: "Contact the GP or public health nurse if the child cannot follow straightforward commands at 3 years.", seekAt: [36], refs: ["hse-milestones-3-5y"] },
];

/** Age bands for the 2 to 5 years "By age" page; the last includes its end. */
export const BANDS_2_5: Band[] = [
  { id: "y2-3", from: 24, to: 36, title: "2 to 3 years", span: "From 2 years up to, not including, 3 years." },
  { id: "y3-4", from: 36, to: 48, title: "3 to 4 years", span: "From 3 years up to, not including, 4 years." },
  { id: "y4-5", from: 48, to: 60, title: "4 to 5 years", span: "From 4 years up to and including 5 years." },
];

export interface BandView2 { band: Band; groups: { section: Section; rows: Row[] }[]; seek: SeekLine[]; seekEarlier: SeekLine[] }

/** For each band: the rows of each milestone whose ages fall in it. rowInBand treats a band's end as included only
 *  for the last band of the birth to 2 years pages; here the 60 month end is checked explicitly, for ages and seek ages.
 *  A dated seek-advice line still applies to an older child, so the lines of the birth to 2 years rows are here too: the
 *  ones dated 24 months fall in the first band, and `seekEarlier` keeps the lines whose ages are all before the band. */
export function byAge2(): BandView2[] {
  const inB = (r: Row, b: Band) => rowInBand(r, b) || (b.to === 60 && (r.points ?? []).includes(60));
  const inside = (at: number[], b: Band) => at.some((m) => m >= b.from && (m < b.to || (b.to === 60 && m === 60)));
  const before = (at: number[], b: Band) => at.length > 0 && at.every((m) => m < b.from);
  const dated = [...SECTIONS, ...SECTIONS_2_5].flatMap((section) => section.rows.filter((r) => r.seekAt?.length).map((row) => ({ section, row })));
  const lines = (test: (at: number[], b: Band) => boolean, b: Band): SeekLine[] =>
    [...mergeSeek(dated.filter(({ row }) => test(row.seekAt!, b))), ...LISTED_2_5.filter((l) => test(l.seekAt, b))];
  return BANDS_2_5.map((band) => ({
    band,
    groups: SECTIONS_2_5.map((section) => ({ section, rows: section.rows.filter((r) => inB(r, band)) })).filter((g) => g.rows.length),
    seek: lines(inside, band),
    seekEarlier: lines(before, band),
  }));
}

/** Rows with no age on the scale. */
export const undated2 = (): { section: Section; row: Row }[] =>
  SECTIONS_2_5.flatMap((section) => section.rows.filter((r) => !r.range && !r.points?.length).map((row) => ({ section, row })));

/** Every reference id these rows use, in order of first use. */
export function citationOrder2(): string[] {
  const seen: string[] = [];
  for (const s of SECTIONS_2_5) {
    for (const r of s.rows) for (const id of r.refs) if (!seen.includes(id)) seen.push(id);
    for (const id of s.noneRefs ?? []) if (!seen.includes(id)) seen.push(id);
  }
  return seen;
}
