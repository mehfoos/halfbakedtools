// Crying, 3–6 months: what public health and professional bodies advise parents.
// FIRST PASS, 5 Dec 2026: not yet independently checked, not approved by the owner, and not on any page (no age page
// imports this module yet). Each tick was read in the owner's copy; the exact words behind every tick are in the
// project file parenting/crying-3-6m-first-pass-quotes.md and the scope doc tab "Crying 3–6m: working table".
// Age rule (DECISIONS.md, 5 Dec 2026): advice counts if its band covers all of 3–6 months, or starts at 4 months and
// runs to 6 months or later; undated advice counts only where the text doesn't limit it to another age. Each body's
// own range is in "range" ("no age given" where the page states none).
// Each point lists every body whose own page says it, and the reference ids where it says it. Labels are worked out
// from the bodies by labelFor(), using the agreement rules in ../DECISIONS.md.
// Writing rules (DECISIONS.md): one claim per point; never a claim no body makes; keep each body's conditions; read
// each point as a tired parent would if they saw it alone, and keep the limits bodies attach on the point itself.
// Settling to sleep, night waking and safe sleep are in the sleep topic.

import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "NL" | "SST" | "SPF" | "NZFH" | "1177" | "HNZ" | "BR" | "TWN" | "UNICEF";

export type Body = BodyOf<BodyCode>;

// One entry per independent body. NL is two Dutch publications (Thuisarts and the Netherlands Youth Institute) counted
// once, as the 0–3 months topics count the Netherlands once (open question Q5 in the working table).
// Not counted at this age (limited to a younger age, or silent on crying at 3–6 months): AEP, HPB, UY, WHO.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-soothing-crying-baby", "nhs-understanding-your-baby"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-colic", "hse-why-babies-cry"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-colic-relief", "aap-calming-fussy-baby", "aap-self-soothing", "aap-emotional-social-4-7m"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-colic-crying"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-crying-babies", "rcn-bonding-3-12m", "rcn-baby-behaviour-3-12m"] },
  { code: "NL", name: "Thuisarts and the Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["thuisarts-baby-huilt", "nji-baby-huilen"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-sunde-boern-2019"] },
  { code: "SPF", name: "Santé publique France", country: "France", refs: ["spf-calmer-pleurs", "spf-pleurs-de-bebe"] },
  { code: "NZFH", name: "National Centre for Early Prevention", country: "Germany", refs: ["nzfh-schreibabys", "nzfh-baby-schreit-viel"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-spadbarnskolik", "se-1177-nar-sma-barn-skriker"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-power-to-protect", "healthnz-he7012"] },
  { code: "BR", name: "Ministry of Health (Ministério da Saúde)", country: "Brazil", refs: ["br-caderneta-crianca-7ed"] },
  { code: "TWN", name: "Health Promotion Administration", country: "Taiwan", refs: ["hpa-child-health-handbook-2026"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-why-babies-cry"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "SST", "SPF", "NZFH", "1177", "BR", "TWN"];

export type Section = "normal" | "soothing" | "review" | "feeding" | "yourself" | "safety" | "help";

export type Point = PointOf<BodyCode, Section>;

const T = true;

export const POINTS: Point[] = [
  // What's normal at this age
  { id: "N1", section: "normal", text: "Crying is still normal at this age. It is how babies tell you they need something.",
    says: { NHS: ["nhs-soothing-crying-baby", "nhs-understanding-your-baby"], HSE: ["hse-why-babies-cry"], CPS: ["cps-colic-crying"], RCN: ["rcn-crying-babies", "rcn-bonding-3-12m"], NL: ["thuisarts-baby-huilt"], SST: ["sst-sunde-boern-2019"], SPF: ["spf-calmer-pleurs", "spf-pleurs-de-bebe"], NZFH: ["nzfh-baby-schreit-viel"], "1177": ["se-1177-spadbarnskolik", "se-1177-nar-sma-barn-skriker"], HNZ: ["healthnz-he7012", "healthnz-power-to-protect"], BR: ["br-caderneta-crianca-7ed"], UNICEF: ["unicef-why-babies-cry"] },
    range: { NHS: "no age given", HSE: "no age given", CPS: "no age given", RCN: "0 to 12 months / 3 to 6 months", NL: "no age given", SST: "4 to 12 months", SPF: "no age given", NZFH: "no age given", "1177": "newborn to about 1 year", HNZ: "6 weeks to 6 months / no age given", BR: "no age given", UNICEF: "no age given" },
    note: "HNZ says crying is normal, not that it signals a need. Crying that goes on and on can also be a sign of pain or illness (SST, for 4 to 12 months; NHS): see When to get help.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "N1" } },
  { id: "N2", section: "normal", text: "By about 3 to 4 months, most babies cry less than they did in the early weeks.",
    says: { NHS: ["nhs-soothing-crying-baby"], AAP: ["aap-colic-relief"], CPS: ["cps-colic-crying"], RCN: ["rcn-crying-babies"], NL: ["thuisarts-baby-huilt", "nji-baby-huilen"], SPF: ["spf-calmer-pleurs", "spf-pleurs-de-bebe"], NZFH: ["nzfh-baby-schreit-viel"], HNZ: ["healthnz-he7012"], UNICEF: ["unicef-why-babies-cry"] },
    range: { NHS: "no age given", AAP: "no age given; colic page", CPS: "no age given", RCN: "0 to 12 months", NL: "no age given / from about 4 months", SPF: "no age given", NZFH: "no age given", HNZ: "6 weeks to 6 months", UNICEF: "no age given" },
    detail: {
      NHS: "Gradually reduces at around 3 months.",
      AAP: "Fussing declines to 1 or 2 hours a day by 3 to 4 months.",
      CPS: "The peak period of crying is usually over by 3 to 4 months.",
      RCN: "Lessens to about an hour a day by 12 weeks.",
      NL: "Thuisarts: most babies cry a little less after about 11 weeks, about 70 minutes a day. NJi, from about 4 months: as the world gets more predictable and understandable, babies cry less.",
      SPF: "Babies cry most at around 6 weeks; crying then lessens with time (no age given).",
      NZFH: "The crying phase passes, as a rule from the 4th month; but every child is different.",
      HNZ: "Some babies cry more than others, especially between 6 weeks and 3 months.",
      UNICEF: "The amount of crying should go down at 2 to 4 months.",
    },
    note: "These are averages, and some babies still cry a lot after 3 months. CPS: make an appointment with your doctor if your baby cries excessively over a period of more than 3 months. If your baby cries a lot, or you aren't sure why, bodies say to see a doctor, nurse or health visitor: see When to get help.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "N2" } },
  { id: "N3", section: "normal", text: "Some babies cry more than others.",
    says: { NHS: ["nhs-soothing-crying-baby"], HSE: ["hse-why-babies-cry"], CPS: ["cps-colic-crying"], NL: ["thuisarts-baby-huilt"], NZFH: ["nzfh-baby-schreit-viel"], "1177": ["se-1177-nar-sma-barn-skriker"], HNZ: ["healthnz-he7012"] },
    range: { NHS: "no age given", HSE: "no age given", CPS: "no age given", NL: "no age given", NZFH: "no age given", "1177": "newborn to about 1 year", HNZ: "6 weeks to 6 months" },
    note: "AAP, for 4 to 7 months, says babies differ in temperament: some are calm and predictable, others more challenging, and it helps to go along with your baby's temperament rather than try to change it.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "N13" } },
  { id: "N4", section: "normal", text: "Crying is often worse in the late afternoon or evening.",
    says: { NHS: ["nhs-soothing-crying-baby"], HSE: ["hse-colic"], AAP: ["aap-colic-relief"], "1177": ["se-1177-spadbarnskolik"] },
    range: { NHS: "no age given", HSE: "no age given; colic page", AAP: "no age given; colic page", "1177": "0 to 1 year; colic page" },
    note: "HSE and 1177 say this of colic. 1177's general crying page says it is common up to three or four months for a baby to be harder to comfort at one time of day, mostly late afternoon and evening; it says nothing on this for older babies.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "N4" } },
  { id: "N5", section: "normal", text: "Colic (long bouts of crying in a baby who is otherwise well) has usually ended by 3 to 4 months, but some bodies say it can last until about 6 months. If you think your baby has colic, bodies say to have them checked by a doctor or nurse.",
    says: { HSE: ["hse-colic"], AAP: ["aap-colic-relief"], RCN: ["rcn-crying-babies"], "1177": ["se-1177-spadbarnskolik"], UNICEF: ["unicef-why-babies-cry"] },
    range: { HSE: "no age given; colic page", AAP: "no age given; colic page", RCN: "0 to 12 months", "1177": "0 to 1 year; colic page", UNICEF: "no age given" },
    detail: {
      HSE: "Usually ends by 4 months; sometimes lasts until 6 months. Bring your baby to the GP if you are not sure whether it is colic or why they are crying.",
      AAP: "Generally stops by 3 to 4 months; can last until 6 months. First consult your paediatrician to make sure the crying is not due to a medical condition.",
      RCN: "Gives no end age. If you think your baby has colic, get a check-up with your GP or paediatrician to rule out medical causes.",
      "1177": "Most common between 2 weeks and 5 months; passes within a few months. Usually no care is needed, but sometimes a baby needs examining to rule out other causes; contact the child health centre if your baby cries a lot for many days in a row.",
      UNICEF: "Usually goes away by 6 months. Contact your health care provider if your baby continues to cry a great deal.",
    },
    note: "Bodies define colic in slightly different ways. HSE: your baby should be feeding well and gaining weight even if they have colic. AAP: colicky behaviour may also signal a medical problem. 1177: a baby may cry because they need more milk, even if you breastfeed often; your child health centre can weigh your baby. NHS says colic sometimes happens in babies under 5 months. Other bodies give an earlier end (the Spanish Paediatric Association about 4 months, Uruguay about 3 months, the Danish Health Authority the first 3 months): their colic pages aren't counted for this age.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "N5" } },
  { id: "N14", section: "normal", text: "As you get to know your baby, it gets easier to tell what their crying means.",
    says: { HSE: ["hse-why-babies-cry"], SST: ["sst-sunde-boern-2019"], SPF: ["spf-pleurs-de-bebe"], NZFH: ["nzfh-baby-schreit-viel"], "1177": ["se-1177-nar-sma-barn-skriker"], BR: ["br-caderneta-crianca-7ed"], UNICEF: ["unicef-why-babies-cry"] },
    range: { HSE: "no age given", SST: "4 to 12 months", SPF: "no age given", NZFH: "no age given", "1177": "after a few months", BR: "no age given", UNICEF: "by around 4 months" },
    note: "SST, for 4 to 12 months: you can now tell different types of crying apart and fit your response to how serious it is. UNICEF: by around 4 months. BR gives no age: while your child can't yet talk, pay close attention when she cries. RCN, for 3 to 6 months: your baby will still cry to tell you they need something, but by about 5 months you might also hear grunts, squeals and gurgles." },
  { id: "N15", section: "normal", text: "Babies also cry because they are bored, feel alone or want you near.",
    says: { NHS: ["nhs-soothing-crying-baby"], HSE: ["hse-why-babies-cry"], AAP: ["aap-calming-fussy-baby"], RCN: ["rcn-crying-babies"], NL: ["thuisarts-baby-huilt"], SST: ["sst-sunde-boern-2019"], NZFH: ["nzfh-baby-schreit-viel"], "1177": ["se-1177-nar-sma-barn-skriker"], UNICEF: ["unicef-why-babies-cry"] },
    range: { NHS: "no age given", HSE: "no age given", AAP: "no age given", RCN: "0 to 12 months", NL: "no age given", SST: "from 4 months towards 1 year", NZFH: "no age given", "1177": "newborn to about 1 year", UNICEF: "no age given" },
    note: "SST lists these as typical reasons from 4 months, besides hunger and tiredness, along with disliking unfamiliar people (and, from 6 to 7 months, teething)." },
  { id: "N17", section: "normal", text: "From about 4 months, your baby may cry because they can't see you, or be wary of people they don't know.",
    says: { AAP: ["aap-emotional-social-4-7m"], RCN: ["rcn-baby-behaviour-3-12m"], SST: ["sst-sunde-boern-2019"] },
    range: { AAP: "4 to 7 months", RCN: "3 to 12 months", SST: "from 4 months towards 1 year" },
    note: "RCN (3 to 12 months) says fear of strangers and separation anxiety are very common and usually go away gradually through early childhood. NJi dates fear of strangers later, around the first birthday." },
  { id: "N16", section: "normal", text: "As babies get older, they may calm just from seeing or hearing that you are near or on your way.",
    says: { NL: ["nji-baby-huilen"], "1177": ["se-1177-nar-sma-barn-skriker"] },
    range: { NL: "from about 4 months", "1177": "after a few months" },
    note: "NJi: a hungry baby cries until fed in the first weeks, but from a few months stops on hearing a parent or a bottle being made. Every baby is different, and this may come earlier or later." },
  { id: "N6", section: "normal", text: "Sometimes you can't work out why your baby is crying.",
    says: { NHS: ["nhs-soothing-crying-baby", "nhs-understanding-your-baby"], RCN: ["rcn-crying-babies"], NL: ["thuisarts-baby-huilt"], NZFH: ["nzfh-baby-schreit-viel"], "1177": ["se-1177-nar-sma-barn-skriker"], HNZ: ["healthnz-power-to-protect"] },
    range: { NHS: "no age given", RCN: "0 to 12 months", NL: "no age given", NZFH: "no age given", "1177": "newborn to about 1 year", HNZ: "no age given" },
    note: "RCN: so start by checking that your baby isn't sick or hurt; if you're not sure, make an appointment with your GP or call your child and family health nurse. NZFH: if you are unsure whether your baby is in pain or ill, see a paediatrician. If you aren't sure why your baby is crying, see When to get help.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "N11" } },
  { id: "N7", section: "normal", text: "Sometimes a baby who is well will keep crying whatever you try. But crying that will not stop, or that sounds different from your baby's usual cry, can be a sign of illness.",
    says: { NHS: ["nhs-soothing-crying-baby"], HSE: ["hse-colic", "hse-why-babies-cry"], AAP: ["aap-calming-fussy-baby"], SST: ["sst-sunde-boern-2019"], "1177": ["se-1177-nar-sma-barn-skriker"] },
    range: { NHS: "no age given", HSE: "no age given", AAP: "no age given", SST: "4 to 12 months", "1177": "newborn to about 1 year" },
    note: "CPS, Thuisarts, NJi, NZFH and UNICEF also say that sometimes nothing soothes a crying baby, without the warning in the same place (CPS, NZFH and UNICEF list signs of illness or advise seeing a doctor elsewhere on the page). NHS, Thuisarts, UNICEF and 1177: keep holding or comforting your baby anyway. What each body says to do if the crying won't stop is under When to get help.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "N12" } },
  { id: "N8", section: "normal", text: "Respond to your baby's crying with comfort: it helps them feel safe.",
    says: { NHS: ["nhs-understanding-your-baby"], HSE: ["hse-why-babies-cry"], RCN: ["rcn-crying-babies"], NL: ["thuisarts-baby-huilt"], SST: ["sst-sunde-boern-2019"], SPF: ["spf-calmer-pleurs", "spf-pleurs-de-bebe"], NZFH: ["nzfh-baby-schreit-viel"], "1177": ["se-1177-nar-sma-barn-skriker"], UNICEF: ["unicef-why-babies-cry"] },
    range: { NHS: "no age given", HSE: "no age given", RCN: "0 to 12 months", NL: "no age given", SST: "4 to 12 months", SPF: "no age given", NZFH: "no age given", "1177": "newborn to about 1 year", UNICEF: "no age given" },
    note: "Bodies differ on how quickly to respond: see the open question in the working table (D1). SPF: respond quickly and calmly; it is a false idea that a baby should be left to cry to calm down alone. HSE: not responding or ignoring their cry increases your baby's stress levels. NJi (children up to 2 years): comforting at once or letting your baby cry for a moment first can both work; try to wait before responding if nothing is really the matter. SST, for 4 to 12 months: parents can think about whether the baby should gradually get used to waiting a moment. AAP's page on self-soothing: rather than picking your baby up at once, try calming in steps, starting with your eyes and voice. Ways of settling a baby to sleep are under sleep.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "N8" } },
  { id: "N9", section: "normal", text: "Picking up or comforting your baby won't spoil them.",
    says: { HSE: ["hse-colic"], CPS: ["cps-colic-crying"] },
    range: { HSE: "no age given; colic page", CPS: "no age given" },
    note: "HSE says this of a baby with colic.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "N9" } },
  { id: "N10", section: "normal", text: "Your baby isn't crying to annoy you or to be naughty.",
    says: { NHS: ["nhs-understanding-your-baby"], SST: ["sst-sunde-boern-2019"], SPF: ["spf-calmer-pleurs", "spf-pleurs-de-bebe"], NZFH: ["nzfh-baby-schreit-viel"], "1177": ["se-1177-nar-sma-barn-skriker"], HNZ: ["healthnz-power-to-protect"] },
    range: { NHS: "no age given", SST: "no age given", SPF: "no age given", NZFH: "no age given", "1177": "newborn to about 1 year", HNZ: "no age given" },
    note: "NJi says that from about seven months babies notice that parents respond to crying and can use it to get their way; that is outside this age band.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "N10" } },
  // Soothing
  { id: "S10", section: "soothing", text: "Check the basics first, such as hunger, a dirty nappy, being too hot or too cold, or tiredness.",
    says: { NHS: ["nhs-soothing-crying-baby", "nhs-understanding-your-baby"], HSE: ["hse-why-babies-cry"], AAP: ["aap-calming-fussy-baby", "aap-self-soothing"], CPS: ["cps-colic-crying"], RCN: ["rcn-crying-babies"], NL: ["thuisarts-baby-huilt"], SPF: ["spf-calmer-pleurs", "spf-pleurs-de-bebe"], NZFH: ["nzfh-baby-schreit-viel"], "1177": ["se-1177-nar-sma-barn-skriker"], HNZ: ["healthnz-power-to-protect"], UNICEF: ["unicef-why-babies-cry"] },
    range: { NHS: "no age given", HSE: "no age given", AAP: "no age given", CPS: "no age given", RCN: "0 to 12 months", NL: "no age given", SPF: "no age given", NZFH: "no age given", "1177": "newborn to about 1 year", HNZ: "no age given", UNICEF: "no age given" },
    note: "RCN: start by checking that your baby isn't sick or hurt. CPS and AAP also list seeming to be in pain, or having a fever: see When to get help. HSE: also check that no clothing label is digging in and no hair is wrapped around a finger or toe.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "S10" } },
  { id: "S1", section: "soothing", text: "Hold, cuddle or carry your baby close, for example in a sling or carrier.",
    says: { NHS: ["nhs-soothing-crying-baby", "nhs-understanding-your-baby"], HSE: ["hse-colic", "hse-why-babies-cry"], AAP: ["aap-colic-relief", "aap-emotional-social-4-7m", "aap-calming-fussy-baby"], CPS: ["cps-colic-crying"], RCN: ["rcn-crying-babies"], NL: ["thuisarts-baby-huilt", "nji-baby-huilen"], SPF: ["spf-calmer-pleurs", "spf-pleurs-de-bebe"], NZFH: ["nzfh-baby-schreit-viel"], "1177": ["se-1177-spadbarnskolik", "se-1177-nar-sma-barn-skriker"], HNZ: ["healthnz-power-to-protect"], UNICEF: ["unicef-why-babies-cry"] },
    range: { NHS: "no age given", HSE: "no age given", AAP: "no age given / 4 to 7 months", CPS: "no age given", RCN: "0 to 12 months", NL: "no age given / up to 2 years", SPF: "no age given", NZFH: "no age given", "1177": "newborn to about 1 year", HNZ: "no age given", UNICEF: "no age given" },
    note: "NHS links to outside guidance on safe babywearing, and HSE says to place your baby safely in a sling: see the safety point on slings. NZFH: what works can change; carrying in a sling may suit the first weeks and no longer suit two months later. SPF suggests skin-to-skin contact \"if they are very small\"; NHS, HSE and UNICEF suggest it without an age.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "S1" } },
  { id: "S2", section: "soothing", text: "Try gentle movement, such as rocking, walking with your baby, or a ride in the pram or car.",
    says: { NHS: ["nhs-soothing-crying-baby", "nhs-understanding-your-baby"], HSE: ["hse-colic", "hse-why-babies-cry"], AAP: ["aap-colic-relief", "aap-calming-fussy-baby"], CPS: ["cps-colic-crying"], RCN: ["rcn-crying-babies"], NL: ["nji-baby-huilen"], SPF: ["spf-calmer-pleurs", "spf-pleurs-de-bebe"], NZFH: ["nzfh-baby-schreit-viel"], "1177": ["se-1177-nar-sma-barn-skriker"], HNZ: ["healthnz-power-to-protect"], UNICEF: ["unicef-why-babies-cry"] },
    range: { NHS: "no age given", HSE: "no age given", AAP: "no age given", CPS: "no age given", RCN: "0 to 12 months", NL: "up to 2 years", SPF: "no age given", NZFH: "no age given", "1177": "newborn to about 1 year", HNZ: "no age given", UNICEF: "no age given" },
    note: "RCN: go for a drive only if you're not too tired. AAP's page on self-soothing warns against intense movement such as bouncing on an exercise ball with your baby: see the safety point below. If your baby falls asleep in a car seat or on the move, bodies say to move them to a firm, flat surface on their back (NHS: as soon as possible): see the safety point below.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "S2" } },
  { id: "S3", section: "soothing", text: "Try calming sounds, such as talking, singing, soft music or steady background noise (\"white noise\").",
    says: { NHS: ["nhs-soothing-crying-baby", "nhs-understanding-your-baby"], HSE: ["hse-colic", "hse-why-babies-cry"], AAP: ["aap-colic-relief", "aap-emotional-social-4-7m", "aap-calming-fussy-baby"], CPS: ["cps-colic-crying"], RCN: ["rcn-crying-babies", "rcn-bonding-3-12m"], NL: ["thuisarts-baby-huilt", "nji-baby-huilen"], SPF: ["spf-calmer-pleurs", "spf-pleurs-de-bebe"], NZFH: ["nzfh-baby-schreit-viel"], "1177": ["se-1177-nar-sma-barn-skriker"], HNZ: ["healthnz-power-to-protect"], UNICEF: ["unicef-why-babies-cry"] },
    range: { NHS: "no age given", HSE: "no age given", AAP: "no age given / 4 to 7 months", CPS: "no age given", RCN: "0 to 12 months / 3 to 6 months", NL: "no age given / up to 2 years", SPF: "no age given", NZFH: "no age given", "1177": "newborn to about 1 year", HNZ: "no age given", UNICEF: "no age given" },
    note: "HSE says there is no scientific research behind music and white noise, but some parents find them helpful.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "S3" } },
  { id: "S4", section: "soothing", text: "Cut down stimulation: a quiet room and dim lights.",
    says: { NHS: ["nhs-understanding-your-baby"], HSE: ["hse-colic", "hse-why-babies-cry"], AAP: ["aap-self-soothing"], CPS: ["cps-colic-crying"], RCN: ["rcn-crying-babies"], SPF: ["spf-calmer-pleurs", "spf-pleurs-de-bebe"], "1177": ["se-1177-nar-sma-barn-skriker"] },
    range: { NHS: "no age given", HSE: "no age given", AAP: "no age given", CPS: "no age given", RCN: "0 to 12 months", SPF: "no age given", "1177": "newborn to about 1 year" },
    note: "NHS's soothing page lists overstimulation as a reason for crying, and says too much rocking and singing can sometimes keep a baby awake. 1177 says this of a baby who is overtired or overstimulated.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "S4" } },
  { id: "S14", section: "soothing", text: "Try one way of soothing at a time and give it a few minutes. Switching quickly between many can overstimulate your baby.",
    says: { AAP: ["aap-self-soothing"], NZFH: ["nzfh-baby-schreit-viel"], "1177": ["se-1177-nar-sma-barn-skriker"] },
    range: { AAP: "no age given", NZFH: "no age given", "1177": "newborn to about 1 year" },
    detail: {
      AAP: "For an inconsolable baby: one strategy for about 5 minutes before moving to the next; the crying may get worse before it eases.",
      NZFH: "Take enough time for each method. A method that didn't work earlier may work later, and the other way round.",
      "1177": "If you change method quickly, the baby has no time to respond to what you do and goes on crying.",
    },
    note: "This is about a baby who is otherwise well. If your baby can't be comforted or their cry is unusual, see When to get help. NZFH adds that for a baby who is often hard to calm, it can be better to pick them up and carry them straight away." },
  { id: "S5", section: "soothing", text: "A warm bath may help.",
    says: { NHS: ["nhs-soothing-crying-baby", "nhs-understanding-your-baby"], HSE: ["hse-colic", "hse-why-babies-cry"], CPS: ["cps-colic-crying"], RCN: ["rcn-crying-babies"], "1177": ["se-1177-spadbarnskolik"], HNZ: ["healthnz-power-to-protect"] },
    range: { NHS: "no age given", HSE: "no age given", CPS: "no age given", RCN: "0 to 12 months", "1177": "0 to 1 year; colic page", HNZ: "no age given" },
    note: "HNZ: never leave your baby unattended in the bath. NHS: it calms some babies but makes others cry more. 1177 suggests a bath just before the time your baby usually starts crying.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "S5" } },
  { id: "S6", section: "soothing", text: "Stroke or gently massage your baby's back or tummy.",
    says: { NHS: ["nhs-soothing-crying-baby", "nhs-understanding-your-baby"], HSE: ["hse-colic"], AAP: ["aap-colic-relief", "aap-calming-fussy-baby"], RCN: ["rcn-crying-babies", "rcn-bonding-3-12m"], SPF: ["spf-calmer-pleurs", "spf-pleurs-de-bebe"], NZFH: ["nzfh-baby-schreit-viel"], "1177": ["se-1177-spadbarnskolik", "se-1177-nar-sma-barn-skriker"], HNZ: ["healthnz-power-to-protect"], UNICEF: ["unicef-why-babies-cry"] },
    range: { NHS: "no age given", HSE: "no age given; colic page", AAP: "no age given", RCN: "0 to 12 months / 3 to 6 months", SPF: "no age given", NZFH: "no age given", "1177": "newborn to about 1 year", HNZ: "no age given", UNICEF: "no age given" },
    note: "NHS, AAP and UNICEF describe doing this with your baby lying tummy-down across your lap or knees. AAP: if your baby falls asleep this way, always lay them down in their cot on their back. SPF describes a tummy-down hold along your forearm for \"a small baby\". 1177: some babies don't like massage at all. HSE on tummy massage: before your baby is likely to cry, and not after a feed.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "S6" } },
  { id: "S8", section: "soothing", text: "Let your baby suck: at the breast, or on a dummy (pacifier).",
    says: { NHS: ["nhs-soothing-crying-baby", "nhs-understanding-your-baby"], AAP: ["aap-colic-relief", "aap-calming-fussy-baby", "aap-self-soothing"], CPS: ["cps-colic-crying"], RCN: ["rcn-crying-babies"], "1177": ["se-1177-spadbarnskolik", "se-1177-nar-sma-barn-skriker"] },
    range: { NHS: "no age given", AAP: "no age given", CPS: "no age given", RCN: "0 to 12 months", "1177": "newborn to about 1 year" },
    note: "RCN: if your baby is 3 to 4 months or older, you could also help them find their own fingers or thumb to suck; AAP suggests a dummy, thumb or finger. NHS: a dummy if offering the breast isn't possible. 1177's colic page: a dummy if your baby clearly needs to suck. AAP: if it is not yet time for a feed; some breastfed babies will refuse a dummy.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "S8" } },
  { id: "S13", section: "soothing", text: "Give your baby something to look at or listen to, or a change of scene.",
    says: { NHS: ["nhs-soothing-crying-baby"], HSE: ["hse-why-babies-cry"], AAP: ["aap-emotional-social-4-7m", "aap-calming-fussy-baby"], RCN: ["rcn-crying-babies"], NL: ["nji-baby-huilen"] },
    range: { NHS: "no age given", HSE: "no age given", AAP: "4 to 7 months / no age given", RCN: "0 to 12 months", NL: "up to 2 years" },
    note: "NHS: for example music on the radio, a rattle, or a mobile above the cot. AAP, for 4 to 7 months: distracting an irritable baby can help; if they scream because a toy is out of reach, move them to the floor so they can reach it themselves. AAP, for a bored baby: quietly sing or hum, or go for a walk. HSE: try leaving their nappy off and letting them kick their legs. RCN and 1177 give needing a change as a reason for crying." },
  { id: "S11", section: "soothing", text: "Watch for signs that your baby is tired, and help them to sleep.",
    says: { RCN: ["rcn-crying-babies"], HNZ: ["healthnz-power-to-protect"] },
    range: { RCN: "0 to 12 months", HNZ: "no age given" },
    note: "RCN: signs include yawning, making fists, touching their face or head, or getting fussy. Settling a baby to sleep is covered under sleep.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "S11" } },
  // Keeping a note
  { id: "S12", section: "review", text: "Keep a note of when your baby cries. It can show patterns, and you can share it with your health visitor, nurse or doctor.",
    says: { NHS: ["nhs-soothing-crying-baby"], AAP: ["aap-calming-fussy-baby"], SST: ["sst-sunde-boern-2019"] },
    range: { NHS: "no age given", AAP: "no age given", SST: "no age given" },
    note: "AAP: talk with your child's doctor about it, to see if the crying is related to sleeping or eating. SST's crying diary follows its text on long-lasting crying in the first months and gives no age of its own.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "S12" } },
  // Feeding and wind
  { id: "F1", section: "feeding", text: "Burp (wind) your baby during or after feeds.",
    says: { HSE: ["hse-colic", "hse-why-babies-cry"], NL: ["thuisarts-baby-huilt"], "1177": ["se-1177-spadbarnskolik"], HNZ: ["healthnz-power-to-protect"] },
    range: { HSE: "no age given", NL: "no age given", "1177": "0 to 1 year; colic page", HNZ: "no age given" },
    note: "HNZ suggests burping without saying when. HSE (on its colic page) and 1177 say this of colic; HSE's page on why babies cry says it of a baby who may have wind, colic or reflux.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "F1" } },
  { id: "F2", section: "feeding", text: "Talk to a doctor, nurse or health visitor before changing feeds, formula or a breastfeeding parent's diet.",
    says: { HSE: ["hse-colic"], AAP: ["aap-colic-relief", "aap-calming-fussy-baby"], CPS: ["cps-colic-crying"], "1177": ["se-1177-spadbarnskolik"] },
    range: { HSE: "no age given; colic page", AAP: "no age given", CPS: "no age given", "1177": "0 to 1 year; colic page" },
    note: "CPS: changing how you feed probably won't help the crying. AAP lists cutting foods from a breastfeeding parent's diet as something to try, after talking to a paediatrician. HSE and 1177 suggest a breastfeeding parent avoids caffeine. 1177: cutting out foods yourself risks delaying a diagnosis.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "F2" } },
  // Looking after yourself
  { id: "P1", section: "yourself", text: "Share the care: take turns with a partner, and ask family or friends to help.",
    says: { NHS: ["nhs-soothing-crying-baby", "nhs-understanding-your-baby"], HSE: ["hse-colic", "hse-why-babies-cry"], AAP: ["aap-colic-relief", "aap-calming-fussy-baby"], CPS: ["cps-colic-crying"], RCN: ["rcn-crying-babies"], NL: ["thuisarts-baby-huilt", "nji-baby-huilen"], SST: ["sst-sunde-boern-2019"], SPF: ["spf-calmer-pleurs", "spf-pleurs-de-bebe"], NZFH: ["nzfh-baby-schreit-viel"], "1177": ["se-1177-spadbarnskolik", "se-1177-nar-sma-barn-skriker"], HNZ: ["healthnz-power-to-protect"], UNICEF: ["unicef-why-babies-cry"] },
    range: { NHS: "no age given", HSE: "no age given", AAP: "no age given", CPS: "no age given", RCN: "0 to 12 months", NL: "no age given / up to 2 years", SST: "no age given", SPF: "no age given", NZFH: "no age given", "1177": "newborn to about 1 year", HNZ: "no age given", UNICEF: "no age given" },
    carriedFrom: { band: "0-3m", topic: "crying", id: "P1" } },
  { id: "P9", section: "yourself", text: "When someone else looks after your baby, choose people you trust.",
    says: { CPS: ["cps-colic-crying"], HNZ: ["healthnz-power-to-protect", "healthnz-he7012"], UNICEF: ["unicef-why-babies-cry"] },
    range: { CPS: "no age given", HNZ: "no age given / 6 weeks to 6 months", UNICEF: "no age given" },
    note: "HNZ, for 6 weeks to 6 months: make sure your sitter is safe with a crying baby and knows what to do if your baby is unsettled.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "P9" } },
  { id: "P2", section: "yourself", text: "If you feel you can't cope, put your baby down somewhere safe, such as their cot, and step away for a few minutes.",
    safety: T,
    says: { NHS: ["nhs-soothing-crying-baby", "nhs-understanding-your-baby"], AAP: ["aap-colic-relief", "aap-calming-fussy-baby"], CPS: ["cps-colic-crying"], RCN: ["rcn-crying-babies"], NL: ["nji-baby-huilen"], SST: ["sst-sunde-boern-2019"], SPF: ["spf-calmer-pleurs", "spf-pleurs-de-bebe"], NZFH: ["nzfh-baby-schreit-viel"], "1177": ["se-1177-spadbarnskolik", "se-1177-nar-sma-barn-skriker"], HNZ: ["healthnz-power-to-protect", "healthnz-he7012"], UNICEF: ["unicef-why-babies-cry"] },
    range: { NHS: "no age given", AAP: "no age given", CPS: "no age given", RCN: "0 to 12 months", NL: "up to 2 years", SST: "no age given", SPF: "no age given", NZFH: "no age given", "1177": "newborn to about 1 year", HNZ: "no age given / 6 weeks to 6 months", UNICEF: "no age given" },
    note: "1177: make sure your baby is lying safely and can't roll onto the floor or hurt themselves. NZFH gives the cot or the floor as safe places; AAP a cot or playpen without blankets and soft toys. AAP and SPF: lay your baby on their back. How long: NHS and 1177 a few minutes; UNICEF 5 to 10 minutes; AAP about 10 to 15 minutes; NZFH look in on your baby every few minutes. AAP and HNZ: check on your baby, but only pick them up when you're calm.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "P2" } },
  { id: "P8", section: "yourself", text: "Have a plan for what you will do if the crying gets too much for you.",
    says: { CPS: ["cps-colic-crying"], HNZ: ["healthnz-power-to-protect"] },
    range: { CPS: "no age given", HNZ: "no age given" },
    note: "CPS: write it down or tell someone about it.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "P8" } },
  { id: "P3", section: "yourself", text: "It isn't your fault.",
    says: { HSE: ["hse-colic"], CPS: ["cps-colic-crying"], NZFH: ["nzfh-baby-schreit-viel"], "1177": ["se-1177-spadbarnskolik"] },
    range: { HSE: "no age given; colic page", CPS: "no age given", NZFH: "no age given", "1177": "0 to 1 year; colic page" },
    note: "HSE, CPS, 1177 and UNICEF also say the crying will pass (HSE: all babies with colic have improved by 4 to 6 months). If your baby still cries a lot, bodies say to see a doctor, nurse or health visitor: see When to get help.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "P3" } },
  { id: "P4", section: "yourself", text: "Look after yourself, for example by resting when you can, eating and drinking, and taking breaks.",
    says: { HSE: ["hse-colic", "hse-why-babies-cry"], CPS: ["cps-colic-crying"], RCN: ["rcn-crying-babies"], NL: ["nji-baby-huilen"], SST: ["sst-sunde-boern-2019"], "1177": ["se-1177-nar-sma-barn-skriker"], UNICEF: ["unicef-why-babies-cry"] },
    range: { HSE: "no age given", CPS: "no age given", RCN: "0 to 12 months", NL: "up to 2 years", SST: "no age given", "1177": "newborn to about 1 year", UNICEF: "no age given" },
    note: "HSE: when you know that your baby's needs are met.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "P4" } },
  { id: "P5", section: "yourself", text: "Talk to a doctor, nurse or health visitor if you feel low, anxious, angry or exhausted.",
    says: { NHS: ["nhs-soothing-crying-baby", "nhs-understanding-your-baby"], HSE: ["hse-colic", "hse-why-babies-cry"], AAP: ["aap-colic-relief", "aap-self-soothing"], CPS: ["cps-colic-crying"], RCN: ["rcn-crying-babies"], NL: ["thuisarts-baby-huilt", "nji-baby-huilen"], SST: ["sst-sunde-boern-2019"], SPF: ["spf-calmer-pleurs", "spf-pleurs-de-bebe"], NZFH: ["nzfh-schreibabys", "nzfh-baby-schreit-viel"], "1177": ["se-1177-spadbarnskolik", "se-1177-nar-sma-barn-skriker"], HNZ: ["healthnz-he7012", "healthnz-power-to-protect"], UNICEF: ["unicef-why-babies-cry"] },
    range: { NHS: "no age given", HSE: "no age given", AAP: "no age given", CPS: "no age given", RCN: "0 to 12 months", NL: "no age given / up to 2 years", SST: "no age given", SPF: "no age given", NZFH: "no age given", "1177": "newborn to about 1 year", HNZ: "6 weeks to 6 months / no age given", UNICEF: "no age given" },
    note: "HNZ, for 6 weeks to 6 months: keep trying to get help until you make contact with someone. SPF: before you are completely exhausted.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "P5" } },
  { id: "P6", section: "yourself", text: "Try to calm yourself first.",
    says: { NHS: ["nhs-understanding-your-baby"], HSE: ["hse-why-babies-cry"], AAP: ["aap-calming-fussy-baby"], CPS: ["cps-colic-crying"], RCN: ["rcn-crying-babies"], NL: ["nji-baby-huilen"], SST: ["sst-sunde-boern-2019"], SPF: ["spf-calmer-pleurs", "spf-pleurs-de-bebe"], NZFH: ["nzfh-baby-schreit-viel"], HNZ: ["healthnz-power-to-protect"], UNICEF: ["unicef-why-babies-cry"] },
    range: { NHS: "no age given", HSE: "no age given", AAP: "no age given", CPS: "no age given", RCN: "0 to 12 months", NL: "up to 2 years", SST: "no age given", SPF: "no age given", NZFH: "no age given", HNZ: "no age given", UNICEF: "no age given" },
    carriedFrom: { band: "0-3m", topic: "crying", id: "P6" } },
  // Safety
  { id: "X1", section: "safety", text: "Never shake a baby.",
    safety: T,
    says: { NHS: ["nhs-soothing-crying-baby", "nhs-understanding-your-baby"], AAP: ["aap-colic-relief", "aap-calming-fussy-baby"], CPS: ["cps-colic-crying"], RCN: ["rcn-crying-babies"], NL: ["nji-baby-huilen"], SST: ["sst-sunde-boern-2019"], SPF: ["spf-calmer-pleurs", "spf-pleurs-de-bebe"], NZFH: ["nzfh-baby-schreit-viel"], "1177": ["se-1177-spadbarnskolik", "se-1177-nar-sma-barn-skriker"], HNZ: ["healthnz-power-to-protect", "healthnz-he7012"], TWN: ["hpa-child-health-handbook-2026"], UNICEF: ["unicef-why-babies-cry"] },
    range: { NHS: "no age given", AAP: "no age given", CPS: "no age given", RCN: "0 to 12 months", NL: "up to 2 years", SST: "no age given", SPF: "no age given", NZFH: "no age given", "1177": "newborn to about 1 year", HNZ: "no age given / 6 weeks to 6 months", TWN: "infants", UNICEF: "no age given" },
    note: "TWN says never shake your baby violently. 1177: children up to one year can be very seriously injured; just a couple of seconds of shaking can cause lasting injuries.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "X1" } },
  { id: "X8", section: "safety", text: "If you think your baby has been shaken, get medical help straight away. Don't let fear or shame stop you.",
    safety: T,
    says: { HNZ: ["healthnz-power-to-protect"], TWN: ["hpa-child-health-handbook-2026"] },
    range: { HNZ: "no age given", TWN: "infants" },
    detail: {
      HNZ: "Phone 111 for urgent medical help; also call 111 at once if you think your baby may have been injured. Don't let fear or pride stop you.",
      TWN: "Get medical care as soon as possible; don't hold back from telling the doctor out of embarrassment or guilt.",
    },
    carriedFrom: { band: "0-3m", topic: "crying", id: "X8" } },
  { id: "X2", section: "safety", text: "Never hit, throw or shout at a baby.",
    safety: T,
    says: { NHS: ["nhs-understanding-your-baby"], AAP: ["aap-calming-fussy-baby"], CPS: ["cps-colic-crying"], SPF: ["spf-calmer-pleurs", "spf-pleurs-de-bebe"], "1177": ["se-1177-nar-sma-barn-skriker"], HNZ: ["healthnz-he7012"], TWN: ["hpa-child-health-handbook-2026"], UNICEF: ["unicef-why-babies-cry"] },
    range: { NHS: "no age given", AAP: "no age given", CPS: "no age given", SPF: "no age given", "1177": "newborn to about 1 year", HNZ: "6 weeks to 6 months", TWN: "infants", UNICEF: "no age given" },
    note: "NHS: never shake or shout at a baby. AAP: it is never safe to shake, throw, hit, slam or jerk any child. CPS: never shake, smother, hit or throw your baby. HNZ, for 6 weeks to 6 months: never shake, hit or smack your baby. TWN: never shake violently, spin or throw your baby. UNICEF: never hit or shout at your baby. 1177: never scream back, and never grab or shake the child. SPF: shouting and harsh words won't help.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "X2" } },
  { id: "X9", section: "safety", text: "Share this advice on crying and never shaking with everyone who looks after your baby.",
    safety: T,
    says: { HNZ: ["healthnz-power-to-protect", "healthnz-he7012"] },
    range: { HNZ: "no age given / 6 weeks to 6 months" },
    carriedFrom: { band: "0-3m", topic: "crying", id: "X9" } },
  { id: "X3", section: "safety", text: "If your baby falls asleep somewhere else, such as a car seat, move them to a firm, flat surface, on their back.",
    safety: T,
    says: { NHS: ["nhs-soothing-crying-baby"], AAP: ["aap-colic-relief", "aap-calming-fussy-baby"], RCN: ["rcn-crying-babies"] },
    range: { NHS: "no age given", AAP: "no age given", RCN: "0 to 12 months" },
    note: "NHS: as soon as possible. AAP says this of a baby who falls asleep lying tummy-down across your knees; RCN of a baby who falls asleep on a walk or a drive. Safe sleep at this age is covered under sleep.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "X3" } },
  { id: "X4", section: "safety", text: "If you are afraid that you or someone else might hurt your baby, get help straight away.",
    safety: T,
    says: { CPS: ["cps-colic-crying"] },
    range: { CPS: "no age given" },
    carriedFrom: { band: "0-3m", topic: "crying", id: "X4" } },
  { id: "X5", section: "safety", text: "Some bodies suggest wrapping (swaddling) to soothe a baby. Stop wrapping once your baby shows signs of rolling onto their tummy (around 3 to 4 months).",
    safety: T,
    says: { RCN: ["rcn-crying-babies"] },
    range: { RCN: "0 to 12 months" },
    note: "On their crying pages, AAP, CPS and HNZ suggest wrapping or swaddling without giving an age to stop (AAP on three pages). Wrapping is therefore not listed as a soothing idea for this age. What other bodies say about when to stop is under Safe sleep (sleep X29).",
    carriedFrom: { band: "0-3m", topic: "crying", id: "X5" } },
  { id: "X6", section: "safety", text: "If you use a sling, follow safe sling guidance.",
    safety: T,
    says: { NHS: ["nhs-soothing-crying-baby"] },
    range: { NHS: "no age given" },
    note: "NHS's crying page links to outside guidance on safe babywearing. HSE says to place your baby \"safely\" in a sling, without saying how; it is not counted here.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "X6" } },
  { id: "X7", section: "safety", text: "Never put your baby on top of a washing machine or dryer.",
    safety: T,
    says: { AAP: ["aap-colic-relief"] },
    range: { AAP: "no age given; colic page" },
    carriedFrom: { band: "0-3m", topic: "crying", id: "X7" } },
  { id: "X10", section: "safety", text: "As your baby gets bigger and heavier, check that the ways you soothe them are still safe.",
    safety: T,
    says: { AAP: ["aap-self-soothing"] },
    range: { AAP: "no age given" },
    note: "AAP's examples: a baby can get too big for a baby swing; bouncing on an exercise ball while holding your baby is risky, and more so as your baby gets heavier." },
  // When to get help (general advice only; medical signs are signposted, see SIGNPOST)
  { id: "H1", section: "help", text: "See a doctor, nurse or health visitor if your baby cries a lot, or if you are not sure why they are crying.",
    says: { NHS: ["nhs-soothing-crying-baby", "nhs-understanding-your-baby"], HSE: ["hse-colic", "hse-why-babies-cry"], AAP: ["aap-colic-relief", "aap-calming-fussy-baby"], CPS: ["cps-colic-crying"], RCN: ["rcn-crying-babies"], NL: ["thuisarts-baby-huilt", "nji-baby-huilen"], SST: ["sst-sunde-boern-2019"], SPF: ["spf-pleurs-de-bebe"], NZFH: ["nzfh-schreibabys", "nzfh-baby-schreit-viel"], "1177": ["se-1177-spadbarnskolik", "se-1177-nar-sma-barn-skriker"], HNZ: ["healthnz-power-to-protect"], UNICEF: ["unicef-why-babies-cry"] },
    range: { NHS: "no age given", HSE: "no age given", AAP: "no age given", CPS: "no age given", RCN: "0 to 12 months", NL: "no age given / up to 2 years", SST: "4 to 12 months", SPF: "no age given", NZFH: "no age given", "1177": "newborn to about 1 year", HNZ: "no age given", UNICEF: "no age given" },
    detail: {
      CPS: "Make an appointment with your doctor if your baby cries excessively over a period of more than 3 months, or if you think your baby is not OK.",
      SST: "For 4 to 12 months: persistent crying can be due to pain or illness; contact the doctor if you are in doubt.",
      "1177": "Contact the child health centre if your baby cries a lot for many days in a row.",
    },
    carriedFrom: { band: "0-3m", topic: "crying", id: "H1" } },
  { id: "H3", section: "help", text: "If your baby cries constantly and can't be comforted, or their cry doesn't sound like their usual cry, get medical advice. Some bodies say to go to an emergency department.",
    safety: T,
    says: { NHS: ["nhs-soothing-crying-baby"], HSE: ["hse-colic", "hse-why-babies-cry"], SST: ["sst-sunde-boern-2019"], "1177": ["se-1177-spadbarnskolik", "se-1177-nar-sma-barn-skriker"] },
    range: { NHS: "no age given", HSE: "no age given", SST: "4 to 12 months", "1177": "newborn to about 1 year" },
    detail: {
      NHS: "It can be a sign they're ill. Contact your GP or call NHS 111 if they have signs of being unwell; the page lists signs for calling 999.",
      HSE: "Bring your baby to the emergency department if they are crying inconsolably or have a weak or high-pitched cry (on its colic page). Talk to your GP if the crying seems unusual (on its page on why babies cry).",
      SST: "For 4 to 12 months: persistent crying can be due to pain or illness, especially with other signs that the baby is unwell. Contact the doctor if you are in doubt.",
      "1177": "For newborn to about 1 year: contact a health centre or out-of-hours clinic at once if your baby cries intensely or in bouts and can't be comforted, cries for large parts of the day, cries in a different way from usual (for example whimpers or moans), or isn't their usual self; go to an emergency department if those are closed. Its colic page says to contact an emergency department at once.",
    },
    note: "This point repeats only what bodies say about the crying itself. The other signs of illness they list (such as fever, feeding, vomiting, rash or breathing) are on their own pages, linked below." },
  { id: "H9", section: "help", text: "Trust your instincts: if you feel something is wrong, get help.",
    says: { NHS: ["nhs-soothing-crying-baby"], HSE: ["hse-colic"], CPS: ["cps-colic-crying"], HNZ: ["healthnz-power-to-protect"], BR: ["br-caderneta-crianca-7ed"] },
    range: { NHS: "no age given", HSE: "no age given; colic page", CPS: "no age given", HNZ: "no age given", BR: "no age given" },
    note: "BR: if you think something isn't right, insist that a professional examines your baby. CPS: if you think your baby is not OK, bring them for a check-up.",
    carriedFrom: { band: "0-3m", topic: "crying", id: "H9" } },
];

// Medical detail is signposted, not restated (owner, 28 Nov 2026): these rows only choose which bodies' pages to link.
// H3 above is proposed as an exception and needs the owner's decision (open question Q3 in the working table).
export const SIGNPOST = {
  // When to get help: fever, feeding, vomiting, the sound of the cry, weight, rash, breathing.
  help: { says: { NHS: ["nhs-soothing-crying-baby"], HSE: ["hse-colic", "hse-why-babies-cry"], AAP: ["aap-calming-fussy-baby"], CPS: T, SST: T, SPF: ["spf-pleurs-de-bebe"], "1177": T } as Point["says"] },
  // Remedies and products (gripe water, drops, herbal remedies, manipulation).
  remedies: { says: { HSE: ["hse-colic"], CPS: T, "1177": ["se-1177-spadbarnskolik"] } as Point["says"] },
};

// Sections are this topic's own groups. Each belongs to one theme of the age page (themes.ts).
export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Crying", intro: "What bodies describe as usual at this age. If something worries you, or your baby seems unwell, see When to get help." },
  { id: "soothing", theme: "calming", title: "Soothing a crying baby", intro: "Not every idea works for every baby, and what works can change as your baby grows." },
  { id: "review", theme: "calming", title: "Keeping a note" },
  { id: "feeding", theme: "calming", title: "Feeding and wind", intro: "Feeding itself is covered under Feeding." },
  { id: "safety", theme: "safety", title: "When crying gets too much" },
  { id: "yourself", theme: "yourself", title: "Coping with crying" },
  { id: "help", theme: "help", title: "Crying" },
];

// Signposted pages shown after a section, in the section's own theme.
export const SIGNPOST_AFTER: Partial<Record<Section, keyof typeof SIGNPOST>> = { feeding: "remedies", help: "help" };

/** This topic, for the age page (themes.ts, age-3-6m.ts). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "crying", title: "Crying", sections: SECTIONS, points: POINTS, bodies: BODIES, translated: TRANSLATED,
  BODY, bodiesOf, refsOf, labelFor,
  signposts: Object.entries(SIGNPOST_AFTER).map(([section, k]) => ({ section: section as Section, kind: k!, says: SIGNPOST[k!].says })),
};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site. From each copy's
// own date as read on 5 Dec 2026; the dates of the new references still have to go into references.json ("post").
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "nhs-understanding-your-baby", body: "NHS", flag: "no date shown" },
  { ref: "nji-baby-huilen", body: "NL", flag: "no date shown" },
  { ref: "nzfh-schreibabys", body: "NZFH", flag: "no date shown" },
  { ref: "nzfh-baby-schreit-viel", body: "NZFH", flag: "no date shown" },
  { ref: "unicef-why-babies-cry", body: "UNICEF", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (the 3–6 months band's own PR adds them):
// the owner's copy of each is filed and its SHA-256 is in the project file parenting/owner-copies-3-6m.tsv.
export const NEW_REFERENCES: { id: string; file: string }[] = [
  { id: "aap-emotional-social-4-7m", file: "aap_emotional-social-4-7m.html" },
  { id: "rcn-bonding-3-12m", file: "rcn_bonding-babies-3-12-months.html" },
  { id: "nhs-understanding-your-baby", file: "nhs_understanding-your-baby.html" },
  { id: "hse-why-babies-cry", file: "hse_why-babies-cry.html" },
  { id: "aap-calming-fussy-baby", file: "aap_calming-a-fussy-baby.html" },
  { id: "aap-self-soothing", file: "aap_self-soothing.html" },
  { id: "nji-baby-huilen", file: "nji_baby-huilen.html" },
  { id: "spf-pleurs-de-bebe", file: "spf_les-pleurs-de-bebe.html" },
  { id: "se-1177-nar-sma-barn-skriker", file: "1177_nar-sma-barn-skriker.html" },
  { id: "nzfh-baby-schreit-viel", file: "nzfh_baby-schreit-viel.html" },
  { id: "rcn-baby-behaviour-3-12m", file: "rcn_baby-behaviour-3-12-months.html" },
];
