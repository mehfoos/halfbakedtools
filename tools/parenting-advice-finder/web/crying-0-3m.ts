// Crying, 0–3 months: what public health and professional bodies advise parents.
// Taken from the working table in the scope doc (first pass 27 Nov 2026; checked line by line against the owner's
// copies 28 Nov; independent second check 29 Nov). Brazil, Health New Zealand, Taiwan and Uruguay added 29 Nov 2026 after
// their own first pass and independent second check. Each point lists every body whose own page says it for babies
// aged 0–3 months, and the reference ids where it says it. Labels are worked out from the bodies by labelFor(), using
// the agreement rules in ../DECISIONS.md, so they can't drift from the list of bodies.
// Writing rules (DECISIONS.md): one claim per point; never a claim no body makes; keep each body's conditions; numbers
// only where a body states them, and then per body in "detail".

import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "NL" | "SST" | "AEP" | "SPF" | "NZFH" | "HPB" | "1177" | "HNZ" | "BR" | "TWN" | "UY"
  | "UNICEF" | "WHO";

export type Body = BodyOf<BodyCode>;

// One entry per independent body. NL is two publications (Thuisarts and the JGZ guideline's parent summary) counted
// once: the JGZ summary points parents to Thuisarts.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-soothing-crying-baby", "nhs-understanding-your-baby"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-colic", "hse-why-babies-cry"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-colic-relief"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-colic-crying"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-crying-babies"] },
  { code: "NL", name: "Thuisarts and the Dutch youth health care guideline", country: "Netherlands", refs: ["thuisarts-baby-huilt", "jgz-excessief-huilen-2025"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-sunde-boern-2019"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-colicos-lactante"] },
  { code: "SPF", name: "Santé publique France", country: "France", refs: ["spf-calmer-pleurs"] },
  { code: "NZFH", name: "National Centre for Early Prevention", country: "Germany", refs: ["nzfh-schreibabys"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-baby-colic"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-spadbarnskolik", "se-1177-nar-sma-barn-skriker"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-power-to-protect"] },
  { code: "BR", name: "Ministry of Health (Ministério da Saúde)", country: "Brazil", refs: ["br-caderneta-crianca-7ed"] },
  { code: "TWN", name: "Health Promotion Administration", country: "Taiwan", refs: ["hpa-child-health-handbook-2026"] },
  { code: "UY", name: "Uruguay Crece Contigo and the Ministry of Public Health", country: "Uruguay", refs: ["ucc-hola-bebe"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-why-babies-cry"] },
  { code: "WHO", name: "World Health Organization", country: "International", refs: ["who-ecd-guideline-2020"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "SST", "AEP", "SPF", "NZFH", "1177", "BR", "TWN", "UY"];

export type Section = "normal" | "soothing" | "review" | "feeding" | "yourself" | "safety" | "against" | "help";

export type Point = PointOf<BodyCode, Section>;

const T = true;
const THU = ["thuisarts-baby-huilt"], JGZ = ["jgz-excessief-huilen-2025"];
// HSE and 1177 each have a second, general page on crying, cited only by H3: every other point cites the colic page.
const HSEC = ["hse-colic"], KOLIK = ["se-1177-spadbarnskolik"];
// NHS's two general pages on crying: most points cite the first.
const NHSS = ["nhs-soothing-crying-baby"], NHSU = ["nhs-understanding-your-baby"];

export const POINTS: Point[] = [
  // What's normal at this age
  { id: "N1", section: "normal", text: "Crying is normal. It is how babies tell you they need something.",
    says: { NHS: NHSS, AAP: T, CPS: T, RCN: T, NL: T, SST: T, AEP: T, SPF: T, "1177": KOLIK, HNZ: T, BR: T, TWN: T, UY: T, UNICEF: T },
    note: "Health New Zealand says crying is normal, not that it signals a need." },
  { id: "N2", section: "normal", text: "Crying usually increases over the first few weeks, then gradually lessens.",
    says: { NHS: NHSS, AAP: T, CPS: T, RCN: T, NL: T, SST: T, SPF: T, UNICEF: T },
    detail: {
      NHS: "Increases from about 2 weeks; gradually reduces at around 3 months.",
      AAP: "Peaks at about 6 weeks; declines by 3 to 4 months.",
      CPS: "A peak period, usually sometime around 3 to 12 weeks; usually over by 3 to 4 months.",
      RCN: "Peaks at 6 to 8 weeks; lessens to about an hour a day by 12 weeks.",
      NL: "JGZ: usually starts to lessen at around 8 weeks; some babies cry most at about 4 weeks. Thuisarts: most babies cry a little less after about 11 weeks.",
      SST: "Peaks during the first two months, then lessens.",
      SPF: "Babies cry most at around 6 weeks, then less.",
      UNICEF: "The amount of crying should go down at 2 to 4 months.",
    } },
  { id: "N3", section: "normal", text: "In the first weeks, babies cry for between about 1 and 3 hours a day on average. The figures differ between bodies.",
    says: { AAP: T, RCN: T, NL: T, SST: T, SPF: T, UNICEF: T },
    detail: {
      AAP: "About 3 hours a day by 6 weeks, falling to 1 or 2 hours a day by 3 to 4 months.",
      RCN: "Almost 2 hours a day on average.",
      NL: "Thuisarts: about 2 hours a day in the first 6 weeks, about 70 minutes after about 11 weeks. JGZ: on average 1 hour 40 minutes or 1 hour 16 minutes a day, depending on the baby's pattern.",
      SST: "About 2 hours a day; some babies cry less, some more.",
      SPF: "2 to 3 hours a day.",
      UNICEF: "Two or more hours a day is common by one month.",
    } },
  { id: "N4", section: "normal", text: "Crying is often worse in the late afternoon or evening.",
    says: { NHS: NHSS, HSE: HSEC, AAP: T, SST: T, AEP: T, HPB: T, "1177": KOLIK, UY: T } },
  { id: "N5", section: "normal", text: "Colic, long bouts of crying in a baby who is otherwise well, usually settles within a few months.",
    says: { HSE: HSEC, AAP: T, CPS: T, SST: T, AEP: T, HPB: T, "1177": KOLIK, UY: T, UNICEF: T },
    note: "Bodies define colic in slightly different ways (how long and how often the crying must happen). If your baby cries a lot, bodies say to see a doctor, nurse or health visitor, and some say to get medical advice straight away for a baby who cries constantly and can't be comforted or whose cry sounds unusual: see When to get help. Ireland's Health Service Executive: your baby should be feeding well and gaining weight even if they have colic. Singapore's Health Promotion Board describes colic as crying in an otherwise well-fed, healthy baby. 1177: a baby may cry because they need more milk, even if you breastfeed often; talk to your child health centre, where your baby can be weighed. If you aren't sure your baby is getting enough milk, talk to your midwife, health visitor or nurse.",
    detail: {
      HSE: "Usually ends by 4 months; sometimes lasts until 6 months.",
      AAP: "Generally stops by 3 to 4 months; can last until 6 months.",
      CPS: "The peak period of crying is usually over by 3 to 4 months.",
      SST: "Passes by itself within a couple of months.",
      AEP: "Disappears at around 4 months; rarely lasts longer.",
      HPB: "Often improves at 3 months; resolved in 90 per cent of babies by 9 months.",
      "1177": "Passes within a few months; most common between 2 weeks and 5 months.",
      UY: "Usually eases at about 3 months and goes away by itself.",
      UNICEF: "Usually goes away by 6 months.",
    } },
  { id: "N6", section: "normal", text: "About 1 in 5 babies cry much more than most; this is often called colic.",
    says: { HSE: HSEC, AAP: T, RCN: T, AEP: T } },
  { id: "N7", section: "normal", text: "Crying is rarely caused by an illness.",
    says: { NL: T, SPF: T },
    detail: { NL: "JGZ: no medical cause in 95 of 100 babies who cry a lot. Thuisarts: a physical cause is found in 5 of 100." },
    note: "Uruguay isn't counted: it says that most of the time the reason is found quickly, and that sometimes crying could be linked to an illness. The Dutch figure is for babies who cry a lot. Bodies still say to see a doctor, nurse or health visitor if your baby cries a lot or you aren't sure why, and to trust your instincts; and some say that constant crying that can't be comforted, or a cry that doesn't sound like your baby's usual cry, can be a sign of illness: see When to get help." },
  { id: "N10", section: "normal", text: "Your baby isn't crying to annoy you or to be naughty.",
    says: { NHS: NHSU, SST: T, SPF: T, HNZ: T },
    note: "NHS: your baby isn't trying to punish you. The Danish Health Authority: never to annoy or tease you. Santé publique France: not to annoy you or out of whim. Health New Zealand: crying doesn't mean your baby is naughty." },
  { id: "N11", section: "normal", text: "Sometimes you can't work out why your baby is crying.",
    says: { NHS: NHSS, CPS: T, RCN: T, NL: THU, AEP: T, HNZ: T, TWN: T },
    note: "Taiwan: many parents can't work out why, and this isn't your fault." },
  { id: "N12", section: "normal", text: "Sometimes your baby will keep crying whatever you try.",
    says: { NHS: NHSS, AAP: T, CPS: T, NL: THU, SST: T, AEP: T, HNZ: T, UNICEF: T },
    note: "NHS, Thuisarts, the Danish Health Authority and UNICEF: keep holding or comforting your baby anyway." },
  { id: "N13", section: "normal", text: "Some babies cry more than others.",
    says: { NHS: NHSS, CPS: T, NL: THU, SST: T, BR: T },
    note: "Brazil: each baby has its own way; some are quieter, others more given to crying." },
  { id: "N8", section: "normal", text: "Respond to your baby's crying warmly and promptly: babies need comfort and closeness.",
    says: { NHS: NHSU, RCN: T, NL: THU, SST: T, SPF: T, BR: T, TWN: T, UY: T, UNICEF: T, WHO: T },
    note: "WHO's guideline is about \"responsive care\" in the first 3 years in general, not about crying. NHS, Brazil, Taiwan and Uruguay speak of comfort and responding to needs, not of how quickly." },
  { id: "N9", section: "normal", text: "Picking up or comforting your baby won't spoil them.",
    says: { HSE: HSEC, CPS: T, RCN: T, BR: T, UY: T } },

  // Soothing ideas
  { id: "S1", section: "soothing", text: "Hold, cuddle or carry your baby close, for example in a sling or carrier.",
    says: { NHS: NHSS, HSE: HSEC, AAP: T, CPS: T, RCN: T, NL: THU, SST: T, AEP: T, SPF: T, HPB: T, "1177": KOLIK, HNZ: T, BR: T, UY: T, UNICEF: T },
    note: "If you use a sling or carrier, keep your baby upright and held close, with their face visible and uncovered and their chin off their chest, and take them out to feed (NHS): see Safe sleep, Out and about, for each body's rules." },
  { id: "S2", section: "soothing", text: "Try gentle movement, such as rocking, walking with your baby, or a ride in the pram or car.",
    says: { NHS: NHSS, HSE: HSEC, AAP: T, CPS: T, RCN: T, SST: T, AEP: T, SPF: T, HPB: T, HNZ: T, UNICEF: T },
    note: "Raising Children Network: go for a drive only if you're not too tired. If your baby falls asleep in a car seat, move them to a firm, flat surface, on their back, as soon as you can; bodies differ on whether a baby can sleep on in a pram: see Safe sleep, Out and about. Singapore's Health Promotion Board also suggests an infant swing: a swing isn't for sleep either." },
  { id: "S3", section: "soothing", text: "Try calming sounds, such as talking, singing, soft music or steady background noise (\"white noise\").",
    says: { NHS: NHSS, HSE: HSEC, AAP: T, CPS: T, RCN: T, NL: THU, SST: T, SPF: T, HPB: T, HNZ: T, TWN: T, UNICEF: T },
    note: "Ireland's Health Service Executive says there is no scientific research behind some of these ideas, but some parents find them helpful. On white noise, the Netherlands Youth Institute says keep it quiet, at least 30 cm from your baby, and only for short spells: see Safe sleep." },
  { id: "S4", section: "soothing", text: "Cut down stimulation: a quiet room and dim lights.",
    says: { NHS: NHSU, HSE: HSEC, CPS: T, RCN: T, SST: T, SPF: T },
    note: "NHS, on a baby who seems overwhelmed: slow down, stop what you are doing, or move them somewhere quieter. It doesn't mention dim lights." },
  { id: "S5", section: "soothing", text: "A warm bath may help.",
    says: { NHS: NHSS, HSE: HSEC, CPS: T, RCN: T, "1177": KOLIK, HNZ: T },
    note: "NHS: it calms some babies but makes others cry more. 1177 suggests a bath just before the time your baby usually starts crying. Health New Zealand: never leave your baby alone in the bath." },
  { id: "S6", section: "soothing", text: "Stroke or gently massage your baby's back or tummy. Some bodies also suggest holding your baby tummy-down along your arm or across your lap.",
    says: { NHS: NHSS, HSE: HSEC, AAP: T, RCN: T, AEP: T, SPF: T, HPB: T, "1177": KOLIK, HNZ: T, TWN: T, UY: T, UNICEF: T },
    note: "The American Academy of Pediatrics: if your baby falls asleep lying tummy-down across your knees, put them in their cot on their back. On their feeding and tummy-time pages, 1177 says don't leave your baby alone while they lie on their tummy, and Ireland's Health Service Executive says don't let your baby sleep on their tummy: gently roll them onto their back straight away. NHS, Singapore's Health Promotion Board, UNICEF, Uruguay, the Spanish Paediatric Association and Santé publique France suggest a tummy-down hold without giving a limit of their own. Ireland's Health Service Executive on tummy massage: before your baby is likely to cry, and not after a feed." },
  { id: "S7", section: "soothing", text: "Wrapping (swaddling) your baby safely may help them feel secure.",
    says: { AAP: T, CPS: T, RCN: T, SST: T, AEP: T, HNZ: T },
    note: "The Danish Health Authority: loosen the wrap while the baby sleeps, to avoid overheating. The Spanish Paediatric Association says only \"wrapped in a blanket\". Health New Zealand: a lightweight blanket. See also the safety point on when to stop wrapping." },
  { id: "S8", section: "soothing", text: "Let your baby suck: at the breast, or on a dummy (pacifier).",
    says: { NHS: NHSS, AAP: T, CPS: T, RCN: T, SST: T, HPB: T, "1177": KOLIK, BR: T },
    note: "The Danish Health Authority: a dummy once breastfeeding is going well. 1177: a dummy if your baby clearly needs to suck. Brazil: at the breast; it advises against dummies, because they can get in the way of breastfeeding." },
  { id: "S9", section: "soothing", text: "Skin-to-skin contact: hold your baby against your bare chest.",
    says: { SST: T, SPF: T, BR: T, UNICEF: T },
    note: "Stay awake while your baby lies on your chest: never fall asleep with your baby on a sofa or armchair (see Safe sleep)." },
  { id: "S10", section: "soothing", text: "Check the basics first, such as hunger, a dirty nappy, being too hot or too cold, or tiredness.",
    says: { NHS: NHSS, CPS: T, RCN: T, NL: T, SST: T, AEP: T, SPF: T, HNZ: T, BR: T, UY: T, UNICEF: T } },
  { id: "S11", section: "soothing", text: "Watch for signs that your baby is tired, and help them to sleep.",
    says: { RCN: T, NL: T, HNZ: T, UY: T } },

  // Tried something? Come back to it
  { id: "S12", section: "review", alsoIn: ["help"], text: "Keep a note of when your baby cries. It can show patterns, and you can share it with your health visitor, nurse or doctor.",
    says: { NHS: NHSS, NL: JGZ, SST: T, HPB: T } },

  // Feeding-related
  { id: "F1", section: "feeding", text: "Burp (wind) your baby during or after feeds.",
    says: { HSE: HSEC, NL: THU, AEP: T, HPB: T, "1177": KOLIK, HNZ: T },
    note: "Health New Zealand suggests burping without saying when." },
  { id: "F2", section: "feeding", alsoIn: ["help"], text: "Talk to a doctor, nurse or health visitor before changing feeds, formula or a breastfeeding parent's diet.",
    says: { HSE: HSEC, AAP: T, CPS: T, AEP: T, "1177": KOLIK },
    note: "The Canadian Paediatric Society: changing how you feed probably won't help the crying. The American Academy of Pediatrics lists cutting foods from a breastfeeding parent's diet as something to try, after talking to a paediatrician. Ireland's Health Service Executive and 1177 suggest a breastfeeding parent avoids caffeine. 1177: don't cut foods from your baby's or your own diet without a doctor." },

  // Looking after yourself
  { id: "P1", section: "yourself", text: "Share the care: take turns with a partner, and ask family or friends to help.",
    says: { NHS: NHSS, HSE: HSEC, AAP: T, CPS: T, RCN: T, NL: THU, SST: T, AEP: T, SPF: T, HPB: T, "1177": KOLIK, HNZ: T, TWN: T, UNICEF: T } },
  { id: "P9", section: "yourself", text: "When someone else looks after your baby, choose people you trust.",
    says: { CPS: T, HNZ: T, UNICEF: T },
    note: "Health New Zealand: only leave your baby with people you trust. The Canadian Paediatric Society: someone you trust who has experience with babies." },
  { id: "P2", section: "yourself", safety: true, alsoIn: ["safety"], text: "If you feel you can't cope, put your baby down somewhere safe, such as their cot, and step away for a few minutes.",
    says: { NHS: NHSS, AAP: T, CPS: T, RCN: T, SST: T, SPF: T, "1177": KOLIK, HNZ: T, UNICEF: T },
    note: "UNICEF suggests 5 to 10 minutes; NHS gives 10 minutes as an example. The American Academy of Pediatrics and Santé publique France: lay your baby on their back; Santé publique France adds, with nothing around them in the cot." },
  { id: "P8", section: "yourself", text: "Have a plan for what you will do if the crying gets too much for you.",
    says: { CPS: T, HNZ: T },
    note: "The Canadian Paediatric Society: write it down or tell someone about it." },
  { id: "P3", section: "yourself", text: "It isn't your fault, and it will pass.",
    says: { HSE: HSEC, CPS: T, SST: T, AEP: T, HPB: T, "1177": KOLIK, TWN: T, UY: T, UNICEF: T },
    note: "The Spanish Paediatric Association, Singapore's Health Promotion Board, the Danish Health Authority, Uruguay and UNICEF say only that it passes; Taiwan says only that it isn't your fault." },
  { id: "P4", section: "yourself", text: "Look after yourself, for example by resting when you can, eating and drinking, and taking breaks.",
    says: { HSE: HSEC, CPS: T, RCN: T, SST: T, AEP: T, "1177": KOLIK, UNICEF: T } },
  { id: "P5", section: "yourself", alsoIn: ["help"], text: "Talk to a doctor, nurse or health visitor if you feel low, anxious, angry or exhausted.",
    says: { NHS: NHSS, HSE: HSEC, AAP: T, CPS: T, RCN: T, NL: T, SST: T, SPF: T, NZFH: T, "1177": KOLIK, HNZ: T, UNICEF: T },
    note: "Health New Zealand lists your midwife, doctor or Well Child provider, and helplines, for help with coping, without naming particular feelings." },
  { id: "P6", section: "yourself", text: "Try to calm yourself first.",
    says: { NHS: NHSU, CPS: T, RCN: T, SST: T, SPF: T, HNZ: T, UY: T, UNICEF: T },
    note: "Health New Zealand: only pick your baby up when you're calm." },

  // Safety
  { id: "X1", section: "safety", safety: true, text: "Never shake a baby.",
    says: { NHS: NHSS, AAP: T, CPS: T, RCN: T, NL: JGZ, SST: T, SPF: T, "1177": KOLIK, HNZ: T, TWN: T, UNICEF: T },
    note: "Taiwan says never shake your baby violently." },
  { id: "X8", section: "safety", safety: true, text: "If you think your baby has been shaken, get medical help straight away. Don't let fear or shame stop you.",
    says: { HNZ: T, TWN: T },
    detail: {
      HNZ: "Call the emergency number for urgent medical help; also call it at once if you think your baby may have been injured. Don't let fear or pride stop you.",
      TWN: "Get medical care as soon as possible; don't hold back from telling the doctor out of embarrassment or guilt.",
    } },
  { id: "X2", section: "safety", safety: true, text: "Never hit, throw or shout at a baby.",
    says: { NHS: NHSU, CPS: T, SPF: T, TWN: T, UNICEF: T },
    note: "NHS: never shake or shout at a baby. The Canadian Paediatric Society: never shake, smother, hit or throw your baby. Taiwan: never throw your baby. UNICEF: never hit or shout at your baby. Santé publique France: shouting and harsh words won't help." },
  { id: "X9", section: "safety", safety: true, text: "Share this advice on crying and never shaking with everyone who looks after your baby.",
    says: { HNZ: T } },
  { id: "X3", section: "safety", safety: true, alsoIn: ["safesleep"], text: "If your baby falls asleep somewhere else, such as a car seat, move them to a firm, flat surface, on their back.",
    says: { NHS: NHSS, AAP: T, RCN: T },
    note: "NHS: as soon as possible. The American Academy of Pediatrics says this of a baby who falls asleep lying tummy-down across your knees; Raising Children Network of a baby who falls asleep on a walk or a drive. For car seats, swings, slings and prams, see Safe sleep, Out and about." },
  { id: "X4", section: "safety", safety: true, text: "If you are afraid that you or someone else might hurt your baby, get help straight away.",
    says: { CPS: T } },
  { id: "X5", section: "safety", safety: true, alsoIn: ["safesleep"], text: "Stop wrapping your baby once they show signs of rolling onto their tummy (around 3 to 4 months).",
    says: { RCN: T } },
  { id: "X6", section: "safety", safety: true, text: "If you use a sling, follow safe sling guidance.",
    says: { NHS: NHSS },
    note: "NHS's crying page links to outside guidance on safe babywearing. NHS's own rules (baby upright, held close and tight, face in view, chin off the chest, and not feeding in the sling) are on its safe sleep page: see Safe sleep, Out and about." },
  { id: "X7", section: "safety", safety: true, text: "Never put your baby on top of a washing machine or dryer.",
    says: { AAP: T } },

  // Advised against
  { id: "A1", section: "against", text: "Don't leave a young baby to cry alone to \"settle themselves\".",
    says: { SPF: T, BR: T, UNICEF: T },
    note: "This is about leaving a baby to cry as a way of settling them. It isn't the same as putting your baby down somewhere safe and stepping away for a few minutes when you can't cope, which bodies advise (Santé publique France and UNICEF among them): see Keeping your baby safe." },

  // When to get help (general advice only; medical signs are signposted, see SIGNPOST). H3 is the one exception in
  // this topic (DECISIONS.md, 5 Dec 2026): it repeats only what bodies say about the crying itself.
  { id: "H1", section: "help", text: "See a doctor, nurse or health visitor if your baby cries a lot, or if you are not sure why they are crying.",
    says: { NHS: NHSS, HSE: HSEC, AAP: T, CPS: T, RCN: T, NL: T, SST: T, AEP: T, NZFH: T, HPB: T, "1177": KOLIK, TWN: T, UY: T, UNICEF: T },
    note: "Uruguay: if your baby is persistently irritable and can't be comforted. Taiwan: if you can't work out why, ask experienced family and friends, or a professional." },
  { id: "H3", section: "help", safety: true, alsoIn: ["normal"], text: "If your baby cries constantly and can't be comforted, or their cry doesn't sound like their usual cry (for example weak, high-pitched, whimpering or moaning), it can be a sign of illness: get medical advice. Some bodies say to do this straight away, or to go to an emergency department. One body says the same of crying that comes at intervals and can't be comforted, especially in the week after the rotavirus vaccine.",
    says: { NHS: NHSS, HSE: ["hse-colic", "hse-why-babies-cry"], "1177": ["se-1177-spadbarnskolik", "se-1177-nar-sma-barn-skriker"], UY: T },
    note: "This point repeats only what bodies say about the crying itself. The other signs of illness they list (such as fever, feeding, vomiting, rash or breathing) aren't listed on this site: see the bodies' own pages, linked under When to get help. The body that names crying at intervals is 1177. Ireland's Health Service Executive and 1177 name the emergency department on their pages about colic; their general pages on crying say less: Ireland's Health Service Executive to talk to your GP if the crying seems unusual, 1177 to contact a health centre or out-of-hours clinic straight away. Colic is long bouts of crying, often in the evening, in a baby who is otherwise well; the American Academy of Pediatrics, Raising Children Network and the Danish Health Authority say to have a baby with colic checked by a doctor, so that other causes are ruled out. The Danish Health Authority (babies under 1 year, p. 114): contact the doctor straight away if your baby is, for example, listless, whimpering, won't eat or sleeps most of the time.",
    detail: {
      NHS: "If your baby is crying constantly and you cannot console or distract them, or the cry does not sound like their normal cry, it can be a sign they're ill. Contact your GP or the NHS's advice line if they have signs of being unwell, such as a high temperature or not being interested in feeding. The page lists the signs for calling the emergency number.",
      HSE: "Under urgent advice on its colic page: bring your baby to the emergency department if they are crying inconsolably, or have a weak or high-pitched cry. Under non-urgent advice on its page on why babies cry: talk to your GP if the crying seems unusual, or you're worried your baby may be ill.",
      "1177": "On its colic page: contact an emergency department straight away if your baby cries at intervals and can't be comforted, especially if they had the rotavirus vaccine in the past week, or if your baby isn't their usual self: for example listless, not wanting to eat, crying in a different way, whimpering or moaning. On its general page on crying (newborn to about 1 year): contact a health centre or out-of-hours clinic straight away, or an emergency department if they are closed, if your baby cries intensely or at intervals and can't be comforted, cries for large parts of the day, cries in a different way from usual (for example whimpers or moans), or isn't their usual self.",
      UY: "See the doctor if your baby is persistently irritable and can't be comforted. The cry of a baby who is ill is usually different, and almost always comes with other warning signs, so it helps to know how your baby usually behaves.",
    } },
  { id: "H9", section: "help", text: "Trust your instincts: if you feel something is wrong, get help.",
    says: { NHS: NHSS, HSE: HSEC, CPS: T, HNZ: T, BR: T },
    note: "Brazil: if you think something isn't right, insist that a professional examines your baby. The Canadian Paediatric Society: if you think your baby is not OK, bring them for a check-up." },
];

// Medical detail is signposted, not restated (owner, 28 Nov 2026): these rows only choose which bodies' pages to link.
// The one exception is H3 above (what bodies say about the crying itself).
export const SIGNPOST = {
  // When to get help: fever, feeding, vomiting, the sound of the cry, blood in poo, floppiness, breathing, falls.
  help: { says: { NHS: NHSS, HSE: HSEC, CPS: T, NL: JGZ, AEP: T, SPF: T, HPB: T, "1177": KOLIK, UY: T } as Point["says"] },
  // Remedies and products (gripe water, drops, herbal remedies, manipulation, tubes).
  remedies: { says: { HSE: HSEC, CPS: T, AEP: T, HPB: T } as Point["says"] },
};

// Sections are this topic's own groups. Each belongs to one theme of the age page (themes.ts); a point can also be
// shown in other themes with alsoIn, so advice that fits several themes isn't missed by someone reading only one.
export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Crying", intro: "What bodies describe as usual at this age. If something worries you, or your baby seems unwell, see When to get help." },
  { id: "soothing", theme: "calming", title: "Soothing a crying baby", intro: "Not every idea works for every baby. Bodies suggest trying different things." },
  { id: "review", theme: "calming", title: "Keeping a note" },
  { id: "feeding", theme: "calming", title: "Feeding and wind", intro: "Feeding itself is covered under Feeding." },
  { id: "against", theme: "calming", title: "Advised against" },
  { id: "safety", theme: "safety", title: "When crying gets too much" },
  { id: "yourself", theme: "yourself", title: "Coping with crying" },
  { id: "help", theme: "help", title: "Crying" },
];

// Signposted pages shown after a section, in the section's own theme.
export const SIGNPOST_AFTER: Partial<Record<Section, keyof typeof SIGNPOST>> = { feeding: "remedies", help: "help" };

/** This topic, for the age page (themes.ts, age-0-3m.ts). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "crying", title: "Crying", sections: SECTIONS, points: POINTS, bodies: BODIES, translated: TRANSLATED,
  BODY, bodiesOf, refsOf, labelFor,
  signposts: Object.entries(SIGNPOST_AFTER).map(([section, k]) => ({ section: section as Section, kind: k!, says: SIGNPOST[k!].says })),
};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site. Checked against
// each page's own date as recorded in references.json ("post"), 29 Nov 2026.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aep-colicos-lactante", body: "AEP", flag: "no date on the page; the site's search lists it as 17 Nov 2010, so it is older than 10 years" },
  { ref: "nzfh-schreibabys", body: "NZFH", flag: "no date shown" },
  { ref: "ucc-hola-bebe", body: "UY", flag: "no date shown; the PDF was made in October 2019" },
  { ref: "unicef-why-babies-cry", body: "UNICEF", flag: "no date shown" },
  { ref: "nhs-understanding-your-baby", body: "NHS", flag: "no date shown" },
];
