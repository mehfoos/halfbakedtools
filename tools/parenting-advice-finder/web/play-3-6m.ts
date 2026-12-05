// Play, bonding and development, 3–6 months: what public health and professional bodies advise parents.
// DRAFT, 5 Dec 2026: first pass plus the independent check's recommendations (R1–R26) and decisions D1–D10, applied
// on the owner's instruction of 5 Dec 2026 to make the judgement call (see ../DECISIONS.md). No age page imports this
// module yet. Each tick was read in the owner's copy; the exact words are in the project file
// parenting/play-3-6m-first-pass-quotes.md, the scope doc tab "Play and development 3–6m: working table" and the
// check's findings.
// Age rule (DECISIONS.md, 5 Dec 2026): advice counts if its band covers all of 3–6 months, or starts at 4 months and
// runs to 6 months or later; undated advice counts sentence by sentence, only where the page isn't written for
// newborns. Each body's own range is in "range" ("no age given" where the page states none).
// Denmark's "4-5 måneder" band is counted here as in the sleep draft; no label on this page depends on it, so if the
// answer on that band is no, remove SST from Y7, M6, M8, M9 and M13 and nothing else changes.
// Singapore's Health Promotion Board is counted only for its screens page (its "Under 18 months" line was re-read on
// 5 Dec 2026 in the owner's copy through Drive's file viewer, because the copy is too large to download; its
// development page is about "the first few months" and is not counted). Also not counted: Santé publique France's "birth to 4-6 months" lines, Germany's
// "Nach den ersten Monaten" section (reading uncertain) and the NHS page "Understanding your baby" (newborn-leaning).
// Milestones and warning signs are signposts only. Writing rules: one claim per point; never a claim no body makes;
// numbers only per body in "detail"; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "NL" | "SST" | "AEP" | "SPF" | "NZFH" | "HPB" | "1177" | "HNZ" | "BR" | "TWN" | "UY"
  | "UNICEF" | "WHO";
export type Body = BodyOf<BodyCode>;

export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-first-sounds-0-6m", "nhs-play-ideas", "nhs-learn-to-talk", "nhs-baby-moves", "nhs-keep-active"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-play-0-6m", "hse-tummy-time", "hse-support-development-0-12m", "hse-communication-0-12m", "hse-screen-time", "hse-attachment-bonding"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-how-active", "aap-tummy-to-play", "aap-emotional-social-4-7m", "aap-cognitive-4-7m", "aap-language-4-7m", "aap-movement-4-7m"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-playtime", "cps-read-speak-sing", "cps-physical-activity", "cps-attachment"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-bonding-3-12m", "rcn-movement-play-babies", "rcn-talking-play-babies", "rcn-playing-with-babies", "rcn-baby-behaviour-3-12m"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-baby-spel", "nji-baby-hechting", "nji-baby-taal"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-sunde-boern-2019"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-juego-juguetes", "aep-ejercicios"] },
  { code: "SPF", name: "Santé publique France", country: "France", refs: ["spf-moments-connexion", "spf-lien-attachement", "spf-activites", "spf-activite-physique", "spf-langage", "spf-ecrans", "spf-exploration", "spf-etapes"] },
  { code: "NZFH", name: "National Centre for Early Prevention", country: "Germany", refs: ["nzfh-spiele", "nzfh-kommunizieren", "nzfh-bindung", "nzfh-medien"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-screen-use"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-utveckling-0-6m"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012"] },
  { code: "BR", name: "Ministry of Health (Ministério da Saúde)", country: "Brazil", refs: ["br-caderneta-crianca-7ed"] },
  { code: "TWN", name: "Health Promotion Administration", country: "Taiwan", refs: ["hpa-child-health-handbook-2026"] },
  { code: "UY", name: "Uruguay Crece Contigo and the Ministry of Public Health", country: "Uruguay", refs: ["ucc-hola-bebe"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-attachment", "unicef-baby-tips", "unicef-science-of-play"] },
  { code: "WHO", name: "World Health Organization", country: "International", refs: ["who-pa-sleep-under5-2019"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "SST", "AEP", "SPF", "NZFH", "1177", "BR", "TWN", "UY"];

export type Section = "normal" | "bonding" | "talking" | "play" | "moving" | "screens";
export type Point = PointOf<BodyCode, Section>;

const T = true;
const NONE = "no age given";
const M06 = "0 to 6 months", M36 = "3 to 6 months", M46 = "4 to 6 months", M47 = "4 to 7 months", M012 = "0 to 12 months";
const M312 = "3 to 12 months", W6M6 = "6 weeks to 6 months", M16 = "1 to 6 months", Y1 = "the first year", M45 = "4 to 5 months";
const U1 = "under 1 year", NZ48 = "4th to 8th month";
const from03 = (id: string) => ({ band: "0-3m" as const, topic: "play", id });

// The NHS pages by short name.
const NFS = ["nhs-first-sounds-0-6m"], NPI = ["nhs-play-ideas"], NLT = ["nhs-learn-to-talk"], NBM = ["nhs-baby-moves"], NKA = ["nhs-keep-active"];
const HP = ["hse-play-0-6m"], HT = ["hse-tummy-time"], HSD = ["hse-support-development-0-12m"], HC = ["hse-communication-0-12m"], HS = ["hse-screen-time"], HA = ["hse-attachment-bonding"];
const AH = ["aap-how-active"], AT = ["aap-tummy-to-play"], AES = ["aap-emotional-social-4-7m"], AC = ["aap-cognitive-4-7m"], AL = ["aap-language-4-7m"], AM = ["aap-movement-4-7m"];
const CP = ["cps-playtime"], CR = ["cps-read-speak-sing"], CPA = ["cps-physical-activity"], CA = ["cps-attachment"];
const RB = ["rcn-bonding-3-12m"], RM = ["rcn-movement-play-babies"], RT = ["rcn-talking-play-babies"], RP = ["rcn-playing-with-babies"], RBH = ["rcn-baby-behaviour-3-12m"];
const NS = ["nji-baby-spel"], NH = ["nji-baby-hechting"], NT = ["nji-baby-taal"];
const SM = ["spf-moments-connexion"], SL = ["spf-lien-attachement"], SA = ["spf-activites"], SAP = ["spf-activite-physique"], SLG = ["spf-langage"], SE = ["spf-ecrans"], SX = ["spf-exploration"], SET = ["spf-etapes"];
const ZS = ["nzfh-spiele"], ZK = ["nzfh-kommunizieren"], ZB = ["nzfh-bindung"], ZM = ["nzfh-medien"];
const UA = ["unicef-attachment"], UT = ["unicef-baby-tips"], US = ["unicef-science-of-play"];

export const POINTS: Point[] = [
  // Closeness and bonding
  { id: "B1", section: "bonding", text: "Respond warmly and reliably when your baby reaches out to you with smiles, sounds or crying. This builds a secure bond.",
    says: { HSE: HC, CPS: [...CR, ...CA], RCN: RB, NL: NH, SPF: SL, NZFH: ZB, "1177": T, HNZ: T, UNICEF: UA },
    range: { HSE: M012, CPS: NONE, RCN: M36, NL: NONE, SPF: Y1, NZFH: NONE, "1177": M46, HNZ: W6M6, UNICEF: NONE },
    note: "Responding doesn't mean stepping in at once every time. The Netherlands Youth Institute says that waiting a moment and watching, while staying available, can also be a sensitive response. Sweden's 1177 suggests sometimes drawing back a little and letting your baby tell you when you are needed. Santé publique France says what matters is answering gently and without delay most of the times your baby calls for you. For crying at sleep time, see the sleep points on settling.",
    carriedFrom: from03("B1") },
  { id: "B2", section: "bonding", text: "You can't spoil a baby by holding or comforting them.",
    says: { HSE: HA, CPS: CA, SPF: SL, UNICEF: UA },
    range: { HSE: NONE, CPS: NONE, SPF: Y1, UNICEF: NONE },
    carriedFrom: from03("B2") },
  { id: "B3", section: "bonding", text: "Give your baby lots of cuddles, holding and gentle touch.",
    says: { HSE: HP, AAP: [...AH, ...AES], CPS: CA, RCN: RB, NL: NH, NZFH: ZB, HNZ: T, UNICEF: UA },
    range: { HSE: M06, AAP: "any age; 4 to 7 months", CPS: NONE, RCN: M312, NL: NONE, NZFH: NONE, HNZ: W6M6, UNICEF: NONE },
    note: "Germany's centre: pick your baby up when they want it, and put them down again when they show they have had enough.",
    carriedFrom: from03("B3") },
  { id: "B5", section: "bonding", text: "Follow your baby's cues: play when they are alert and interested, and slow down or stop when they tire or turn away.",
    says: { HSE: HC, CPS: CR, RCN: RP, SPF: SA, NZFH: [...ZS, ...ZB], "1177": T },
    range: { HSE: M012, CPS: M06, RCN: M312, SPF: NONE, NZFH: NONE, "1177": M46 },
    note: "1177: your baby needs both play and rest in the day. Santé publique France: avoid very exciting play in the evening.",
    carriedFrom: from03("B5") },
  { id: "B6", section: "bonding", text: "Notice what your baby is looking at or interested in, and join in with that.",
    says: { NHS: NFS, HSE: HC, RCN: RT, NL: NS, SPF: SX },
    range: { NHS: M06, HSE: M012, RCN: M312, NL: NONE, SPF: NONE },
    note: "NHS: a baby's attention shifts quickly and doesn't last long.",
    carriedFrom: from03("B6") },
  { id: "B7", section: "bonding", text: "Give your baby your full attention when you are together. Your own phone or screen takes it away.",
    says: { HSE: HS, SPF: SET, NZFH: [...ZK, ...ZM], "1177": T, BR: T },
    range: { HSE: "all ages", SPF: NONE, NZFH: NONE, "1177": M06, BR: "all ages" },
    note: "Germany's centre adds that the aim is a healthy balance, not never looking at your phone. UNICEF says to give your full attention when you play together, without naming phones.",
    alsoIn: ["screens"], carriedFrom: from03("B7") },
  { id: "B8", section: "bonding", text: "You don't need to entertain your baby all the time. A short spell of safe play on their own, with you nearby, is fine.",
    says: { NL: NS, SPF: [...SA, ...SE], "1177": T },
    range: { NL: NONE, SPF: NONE, "1177": M46 },
    note: "The limits are the bodies' own. The Netherlands Youth Institute: always stay nearby to keep your baby safe. Santé publique France: only where there is no risk of accidents and not for too long, and keep an eye on your baby while they play alone. Babies this age start to roll: see the point on beds and changing tables.",
    carriedFrom: from03("B8") },
  { id: "B9", section: "bonding", text: "There is no perfect parent.",
    says: { SPF: SL, UNICEF: UA },
    range: { SPF: Y1, UNICEF: NONE },
    alsoIn: ["yourself"], carriedFrom: from03("B9") },
  { id: "B10", section: "bonding", text: "If bonding feels hard, or caring for your baby leaves you sad or angry, talk to someone about it, such as a health professional.",
    says: { CPS: CA, SPF: SL, "1177": T, HNZ: T, UNICEF: UA },
    range: { CPS: NONE, SPF: Y1, "1177": M06, HNZ: W6M6, UNICEF: NONE },
    note: "Health New Zealand: if low feelings don't go away in a few days, talk straight away to your nurse, doctor or someone you trust.",
    alsoIn: ["yourself", "help"], carriedFrom: from03("B10") },
  { id: "B12", section: "bonding", text: "A regular pattern to the day, with time for play and rest and a bedtime and bath routine, helps your baby feel secure.",
    says: { AAP: AH, "1177": T, HNZ: T },
    range: { AAP: M36, "1177": M46, HNZ: W6M6 },
    note: "This is not about feeding by the clock: feeding times are covered under Feeding. The American Academy of Pediatrics says to aim for a regular schedule that works for your family. Ireland's HSE and Santé publique France speak of daily routines from 6 months. For bedtime routines, see the sleep points." },
  { id: "B13", section: "bonding", text: "Your baby can bond securely with more than one carer.",
    says: { HSE: HA, CPS: CA, NL: NH },
    range: { HSE: NONE, CPS: NONE, NL: NONE },
    note: "The Canadian Paediatric Society adds that the bonds with parents are the most important ones. The Netherlands Youth Institute: a small, steady group of carers suits a baby, and it helps to stay a while when you hand your baby over to someone else." },

  // Talking, singing and reading
  { id: "T1", section: "talking", text: "Talk to your baby through the day, for example about what you are doing.",
    says: { NHS: [...NFS, ...NLT], HSE: [...HSD, ...HC], AAP: AL, CPS: CR, RCN: [...RB, ...RT], NL: [...NT, ...NH], SPF: SLG, NZFH: ZB, "1177": T, HNZ: T, UY: T, UNICEF: UT },
    range: { NHS: M06, HSE: "3 to 6 months; 0 to 12 months", AAP: M47, CPS: "from birth", RCN: "3 to 6 months; 3 to 12 months", NL: NONE, SPF: NONE, NZFH: NONE, "1177": M46, HNZ: W6M6, UY: M47, UNICEF: M16 },
    note: "1177 and the Netherlands Youth Institute: it doesn't matter much what you say, or whether your baby understands.",
    carriedFrom: from03("T1") },
  { id: "T2", section: "talking", text: "Copy your baby's sounds, then pause for them to answer, like a conversation.",
    says: { NHS: [...NFS, ...NLT], HSE: HC, AAP: AL, CPS: CR, RCN: [...RB, ...RT], NL: NT, HNZ: T, UNICEF: [...UT, ...UA] },
    range: { NHS: M06, HSE: M012, AAP: M47, CPS: NONE, RCN: "3 to 6 months; 3 to 12 months", NL: "2 to 6 months", HNZ: W6M6, UNICEF: M16 },
    note: "Ireland's HSE: go at your baby's pace; they need time to take in new things.",
    carriedFrom: from03("T2") },
  { id: "T3", section: "talking", text: "Get face to face and make eye contact when you talk and play.",
    says: { NHS: [...NFS, ...NLT], HSE: HC, CPS: CR, RCN: [...RB, ...RM], NL: NS, SPF: SLG, "1177": T, HNZ: T },
    range: { NHS: M06, HSE: M012, CPS: M06, RCN: "3 to 6 months; 0 to 6 months", NL: NONE, SPF: NONE, "1177": M46, HNZ: W6M6 },
    note: "Ireland's HSE: about arm's length lets your baby focus on your face. 1177: a pram that faces you lets you keep eye contact.",
    carriedFrom: from03("T3") },
  { id: "T4", section: "talking", text: "Smile, laugh and pull faces with your baby, and see if they copy you.",
    says: { NHS: NFS, RCN: RP, NL: NS, BR: T, UNICEF: UT },
    range: { NHS: M06, RCN: M312, NL: NONE, BR: M46, UNICEF: M16 },
    carriedFrom: from03("T4") },
  { id: "T5", section: "talking", text: "Sing songs and rhymes to your baby. The same ones over and over are good.",
    says: { NHS: [...NFS, ...NLT], HSE: [...HC, ...HP], AAP: AH, CPS: CR, RCN: [...RM, ...RP], NL: NS, SPF: [...SLG, ...SM], NZFH: ZB, "1177": T, HNZ: T },
    range: { NHS: M06, HSE: "0 to 12 months; 0 to 6 months", AAP: "any age", CPS: NONE, RCN: "0 to 6 months; 3 to 12 months", NL: NONE, SPF: NONE, NZFH: NONE, "1177": M46, HNZ: W6M6 },
    carriedFrom: from03("T5") },
  { id: "T6", section: "talking", text: "Play rhymes with actions and touch, tickles and counting toes.",
    says: { NHS: NFS, HSE: [...HC, ...HP], RCN: RP, NL: NS, "1177": T, UNICEF: UT },
    range: { NHS: M06, HSE: "0 to 12 months; 0 to 6 months", RCN: M312, NL: NONE, "1177": M46, UNICEF: M16 },
    carriedFrom: from03("T6") },
  { id: "T7", section: "talking", text: "Look at books and pictures together. Sturdy board, cloth or plastic books suit this age.",
    says: { NHS: [...NPI, ...NFS], HSE: HC, AAP: [...AH, ...AM], CPS: CR, RCN: [...RT, ...RP], NL: NT, SPF: [...SLG, ...SA], "1177": T, HNZ: T, BR: T, UNICEF: UT, WHO: T },
    range: { NHS: "any age; from 4 months; 0 to 6 months", HSE: M012, AAP: "3 to 6 months; 4 to 7 months", CPS: NONE, RCN: M312, NL: NONE, SPF: NONE, "1177": M46, HNZ: W6M6, BR: M46, UNICEF: M16, WHO: U1 },
    note: "You don't need to read every word or every page (Ireland's HSE, Canadian Paediatric Society). Babies put books in their mouths, so choose sturdy ones (Canadian Paediatric Society). The NHS's page on learning to talk lists starting books under 6 to 12 months, while its play page says you can start from an early age.",
    carriedFrom: from03("T7") },
  { id: "T8", section: "talking", text: "Talk and sing in the language or languages that come most easily to you.",
    says: { NHS: [...NFS, ...NLT], HSE: HC, CPS: CR, RCN: RT, HNZ: T },
    range: { NHS: "0 to 6 months; any age", HSE: M012, CPS: "from birth", RCN: M312, HNZ: W6M6 },
    carriedFrom: from03("T8") },
  { id: "T9", section: "talking", text: "Play music, and move or dance gently with your baby.",
    says: { NHS: NBM, HSE: HP, AAP: AH, RCN: RM, SPF: SA, HNZ: T },
    range: { NHS: NONE, HSE: M06, AAP: "any age", RCN: M06, SPF: NONE, HNZ: W6M6 },
    carriedFrom: from03("T9") },
  { id: "T10", section: "talking", text: "Use a soft, sing-song voice.",
    says: { NHS: [...NFS, ...NLT], BR: T },
    range: { NHS: M06, BR: M46 },
    note: "Brazil's Ministry of Health: stretch the sounds in the way people naturally do with babies, but say the words correctly, because babies learn from what they hear.",
    carriedFrom: from03("T10") },
  { id: "T11", section: "talking", text: "Point to things your baby can see or hear and name them.",
    says: { NHS: NFS, HSE: HC, CPS: CR, NL: NT, HNZ: T, BR: T },
    range: { NHS: M06, HSE: M012, CPS: "0 to 6 months (pictures)", NL: NONE, HNZ: W6M6, BR: M46 },
    note: "The NHS's page for 0 to 6 months says to point to what catches your baby's eye and say what it is; its page on learning to talk lists naming and pointing under 6 to 12 months." },

  // Play and toys
  { id: "Y1", section: "play", text: "You are your baby's favourite thing to play with. Expensive toys aren't needed; everyday objects will do.",
    says: { NHS: [...NPI, ...NBM], HSE: HC, AAP: AC, CPS: CP, RCN: RP, NL: NS, SPF: [...SA, ...SX], UNICEF: US },
    range: { NHS: "any age", HSE: M012, AAP: M47, CPS: Y1, RCN: M312, NL: NONE, SPF: NONE, UNICEF: NONE },
    note: "Household objects need to be safe: unbreakable, with no loose parts or sharp edges, and too big to swallow (American Academy of Pediatrics, Canadian Paediatric Society). See the point on safe toys.",
    carriedFrom: from03("Y1") },
  { id: "Y2", section: "play", text: "Everyday care, such as nappy changes, baths and walks, is a time to play and talk.",
    says: { NHS: NFS, CPS: CR, RCN: [...RB, ...RT], NL: NH, SPF: SET, UY: T },
    range: { NHS: M06, CPS: NONE, RCN: "3 to 6 months; 3 to 12 months", NL: NONE, SPF: NONE, UY: M47 },
    note: "Never leave your baby alone in the bath: see the point on water.",
    carriedFrom: from03("Y2") },
  { id: "Y4", section: "play", text: "Give your baby safe things to hold, shake and explore. Most things will go in their mouth, so keep them clean and too big to swallow.",
    says: { HSE: [...HP, ...HC], AAP: [...AH, ...AC, ...AM], CPS: CP, RCN: [...RP, ...RBH], AEP: ["aep-ejercicios"], "1177": T, BR: T, UY: T, UNICEF: UT },
    range: { HSE: "0 to 6 months; 0 to 12 months", AAP: "3 to 6 months; 4 to 7 months", CPS: M36, RCN: M312, AEP: M36, "1177": M46, BR: M46, UY: M47, UNICEF: M16 },
    note: "Mouthing is how babies explore at this age (Raising Children Network, 1177, American Academy of Pediatrics). The safety half is the bodies' own: clean and chewable (Ireland's HSE), unbreakable and too large to swallow (American Academy of Pediatrics), no risk of choking or injury (Brazil), and careful with very small objects (Uruguay). The Canadian Paediatric Society adds that toys that make sounds shouldn't be too loud for a baby's ears.",
    alsoIn: ["safety"], carriedFrom: from03("Y4") },
  { id: "Y5", section: "play", text: "Hang toys over a play mat for your baby to bat, kick and reach for.",
    says: { HSE: HP, CPS: CP, RCN: RM, "1177": T },
    range: { HSE: M06, CPS: M36, RCN: M06, "1177": M46 },
    note: "Raising Children Network: make sure your baby can't get tangled in strings. Ireland's HSE: don't use a mobile above the cot or bed, as it can disrupt sleep.",
    carriedFrom: from03("Y5") },
  { id: "Y7", section: "play", text: "Let your baby look in an unbreakable mirror.",
    says: { HSE: [...HP, ...HC], AAP: [...AH, ...AM], SST: T, "1177": T },
    range: { HSE: "0 to 6 months; 0 to 12 months", AAP: "closer to 6 months; 4 to 7 months", SST: M45, "1177": M46 },
    carriedFrom: from03("Y7") },
  { id: "Y8", section: "play", text: "Play peekaboo and other hiding games, such as covering and uncovering your face or a toy.",
    says: { NHS: NBM, HSE: HC, AAP: AC, CPS: CP, RCN: [...RP, ...RT], NL: [...NS, ...NT], NZFH: ZS, "1177": T, HNZ: T, UY: T },
    range: { NHS: NONE, HSE: M012, AAP: M47, CPS: M36, RCN: M312, NL: NONE, NZFH: NZ48, "1177": M46, HNZ: W6M6, UY: M47 },
    note: "Covering a toy as well as your face is from Ireland's HSE and Uruguay. Looking for a hidden toy by themselves comes later: the American Academy of Pediatrics and UNICEF place it at about 9 to 12 months. The NHS's page on learning to talk lists peek-a-boo under 6 to 12 months.",
    carriedFrom: from03("Y8") },
  { id: "Y9", section: "play", safety: true, text: "Choose safe toys: nothing small enough to swallow, no loose or broken parts, and right for your baby's age.",
    says: { NHS: NPI, AAP: [...AC, ...AM], CPS: CP, AEP: ["aep-juego-juguetes"], SPF: SA, HNZ: T, BR: T, UY: T },
    range: { NHS: "all ages", AAP: M47, CPS: Y1, AEP: "under 3 years", SPF: NONE, HNZ: W6M6, BR: M46, UY: M47 },
    note: "The NHS and Santé publique France: never give a baby a toy marked as not suitable for children under 36 months. The Canadian Paediatric Society: anything that fits through a paper towel roll is too small. The NHS: keep button batteries well away; if you think your child has swallowed one, go to A&E straight away or call 999.",
    alsoIn: ["safety"], carriedFrom: from03("Y9") },
  { id: "Y10", section: "play", text: "Get outdoors with your baby.",
    says: { NHS: NKA, AAP: AH, CPS: CPA, SPF: SA },
    range: { NHS: NONE, AAP: "any age", CPS: U1, SPF: NONE },
    note: "Santé publique France: in warm weather protect your baby from the sun, even for an hour at the park.",
    carriedFrom: from03("Y10") },
  { id: "Y14", section: "play", text: "Put toys near your baby so they can reach for them.",
    says: { NHS: NPI, HSE: [...HP, ...HT], CPS: CPA, SPF: SAP, "1177": T, UY: T, UNICEF: UT },
    range: { NHS: "from 4 months", HSE: "0 to 6 months; from 3 months", CPS: U1, SPF: M46, "1177": M46, UY: M47, UNICEF: M16 },
    note: "Ireland's HSE says to place toys just out of reach as your baby gets older, to encourage movement; Raising Children Network lists that under 6 to 12 months." },
  { id: "Y16", section: "play", safety: true, text: "Bath time and water are good for play. Never leave your baby alone in or near water, even for a moment.",
    says: { NHS: NPI, HSE: [...HP, ...HC], "1177": T, BR: T, UY: T },
    range: { NHS: "any age", HSE: "0 to 6 months; 0 to 12 months", "1177": M46, BR: "birth to 6 months", UY: M47 },
    note: "The safety half is from the NHS, Ireland's HSE, 1177 and Brazil; Uruguay speaks only of bath time as a time to play. The NHS: a baby can drown in less than 5 centimetres of water. 1177: an adult must be there when a baby bathes.",
    alsoIn: ["safety"] },

  // Tummy time and moving
  { id: "M1", section: "moving", safety: true, text: "Keep up tummy time every day, only while your baby is awake and you are watching.",
    says: { NHS: [...NBM, ...NKA], HSE: [...HP, ...HT], AAP: [...AH, ...AT], CPS: [...CP, ...CPA], RCN: RM, SPF: SAP, HNZ: T, WHO: T },
    range: { NHS: NONE, HSE: "0 to 6 months; from 3 months", AAP: "3 to 6 months", CPS: U1, RCN: M312, SPF: "before walking", HNZ: W6M6, WHO: U1 },
    note: "Ireland's HSE: avoid tummy time just before or after a feed, especially if your baby has reflux.",
    alsoIn: ["safety"], carriedFrom: from03("M1") },
  { id: "M3", section: "moving", text: "Bodies give different daily amounts of tummy time at this age.",
    says: { HSE: HT, RCN: RM, SPF: SAP, WHO: T },
    range: { HSE: M46, RCN: M312, SPF: "before walking", WHO: "under 1 year, not yet mobile" },
    detail: {
      HSE: "Build up to 60 minutes a day between 4 and 6 months; 5 to 10 minutes at a time, or longer, as your baby gets used to it.",
      RCN: "Build up to 10 to 15 minutes several times a day.",
      SPF: "Spread through the day to reach 30 minutes, for example three times 10 minutes.",
      WHO: "At least 30 minutes spread throughout the day while awake.",
    },
    note: "The American Academy of Pediatrics gives no figure for this age.",
    carriedFrom: from03("M3") },
  { id: "M4", section: "moving", text: "If your baby dislikes the floor, tummy time on your chest or lap counts too.",
    says: { NHS: NBM, RCN: RM },
    range: { NHS: NONE, RCN: M312 },
    note: "NHS: only do this when you are wide awake and unlikely to fall asleep.",
    carriedFrom: from03("M4") },
  { id: "M5", section: "moving", text: "Do tummy time on the floor, on a mat or blanket.",
    says: { HSE: HT, RCN: RM, SPF: SAP, NZFH: ZS, "1177": T },
    range: { HSE: "from 3 months", RCN: M312, SPF: "before walking", NZFH: NZ48, "1177": M46 },
    note: "Ireland's HSE: all tummy time should be on a firm, flat mat.",
    carriedFrom: from03("M5") },
  { id: "M6", section: "moving", text: "During tummy time, get down in front of your baby with your face or a toy. If they get upset or tired, roll them onto their back and try again later.",
    says: { NHS: [...NBM, ...NKA], HSE: HT, AAP: [...AT, ...AM], RCN: RM, SST: T, NZFH: ZS },
    range: { NHS: NONE, HSE: "from 3 months", AAP: "no age given; 4 to 7 months", RCN: M312, SST: M45, NZFH: NZ48 },
    note: "A small rolled towel under your baby's chest or arms can help (NHS, Germany's centre). Stopping and trying again later is from Ireland's HSE and Raising Children Network. Raising Children Network: if your baby just doesn't like tummy time or keeps being sick, see your child health nurse or GP.",
    carriedFrom: from03("M6") },
  { id: "M7", section: "moving", safety: true, text: "Tummy time is for when your baby is awake. If they fall asleep on their tummy, roll them onto their back. Always put your baby down to sleep on their back.",
    says: { HSE: HT, AAP: AT },
    range: { HSE: "all ages on its tummy-time page", AAP: NONE },
    note: "Babies start to roll at this age. For what to do once your baby rolls over by themselves in their sleep, see the safe-sleep points.",
    alsoIn: ["safesleep"], carriedFrom: from03("M7") },
  { id: "M8", section: "moving", text: "Give your baby time on the floor on their back to kick, reach and move freely.",
    says: { NHS: NKA, HSE: HP, AAP: AT, CPS: CPA, SST: T, SPF: SAP, UNICEF: UT, WHO: T },
    range: { NHS: NONE, HSE: M06, AAP: NONE, CPS: U1, SST: M45, SPF: M46, UNICEF: M16, WHO: U1 },
    note: "Santé publique France: on a padded surface such as a mat or carpet.",
    carriedFrom: from03("M8") },
  { id: "M9", section: "moving", text: "Limit the time your baby spends strapped into seats, bouncers and prams while awake.",
    says: { NHS: NKA, AAP: AT, CPS: [...CP, ...CPA], RCN: RM, SST: T, SPF: SAP, UY: T, WHO: T },
    range: { NHS: NONE, AAP: NONE, CPS: U1, RCN: M312, SST: M45, SPF: NONE, UY: M47, WHO: U1 },
    detail: {
      NHS: "Baby walkers, bouncers and seats for no more than 20 minutes at a time; long periods in seats that prop a baby in a sitting position can delay sitting up on their own.",
      CPS: "Not sitting for more than 1 hour at a time.",
      SPF: "Not kept still for more than 1 hour at a stretch.",
      WHO: "Not restrained for more than 1 hour at a time.",
    },
    note: "This is about time awake. It doesn't change car travel: Health New Zealand says to use a properly installed baby car seat for every trip.",
    carriedFrom: from03("M9") },
  { id: "M10", section: "moving", text: "Change your baby's position while they are awake, with time on their tummy and held upright, to help prevent a flat spot on the head.",
    says: { AAP: AT, HNZ: T },
    range: { AAP: NONE, HNZ: "an earlier chapter, pointed to from 6 weeks to 6 months" },
    note: "Health New Zealand: if you have concerns about your baby's head shape, talk to your nurse or doctor.",
    carriedFrom: from03("M10") },
  { id: "M12", section: "moving", safety: true, text: "Baby walkers are not recommended.",
    says: { RCN: RM, HNZ: T },
    range: { RCN: M312, HNZ: NONE },
    note: "Health New Zealand: baby walkers are not safe, and it is better not to use them. Raising Children Network also names jolly jumpers, and says walkers can delay walking and cause injuries when babies reach dangerous places. The NHS puts it more softly: not too much time in a walker or bouncer, and no more than 20 minutes at a time.",
    alsoIn: ["safety"] },
  { id: "M13", section: "moving", text: "You can encourage your baby to roll, for example with a toy placed to one side while they are on the floor.",
    says: { HSE: HP, SST: T, AEP: ["aep-ejercicios"], SPF: SAP, BR: T },
    range: { HSE: M06, SST: M45, AEP: M36, SPF: M46, BR: "around 5 months" },
    note: "The toy is from Santé publique France and Ireland's HSE. The Spanish association's page and Denmark's book describe a little help from your hand, with as little help as possible. Brazil: on a firm covering on the floor. There is no need to train a baby to speed up their development (Santé publique France). Once your baby may roll, never leave them alone on a bed or changing table: see that point." },
  { id: "M14", section: "moving", safety: true, text: "Never leave your baby alone on a bed, changing table or other furniture: they can fall.",
    says: { HNZ: T, BR: T, UY: T },
    range: { HNZ: NONE, BR: "birth to 6 months", UY: M47 },
    note: "Raising Children Network: as your baby gets stronger and starts moving more, move dangerous things away from them.",
    alsoIn: ["safety"] },

  // Screens
  { id: "S1", section: "screens", text: "No screens for babies: no TV, phones or tablets.",
    says: { NHS: [...NFS, ...NBM], HSE: HS, AAP: AH, CPS: [...CP, ...CPA], RCN: RM, AEP: ["aep-juego-juguetes"], SPF: SE, NZFH: ZM, HPB: T, "1177": T, BR: T, TWN: T, WHO: T },
    detail: { HPB: "Under 18 months: no screen use, unless for interactive video chatting.", NHS: "Under 2; if you do use screens, use them for shared activities.", HSE: "18 months or younger: try not to.", AAP: "Babies don't need screens or media at this age.", CPS: "Under 2.", RCN: "Under 2.", AEP: "From 0 to 2 years.", SPF: "Under 3.", NZFH: "Under 3.", "1177": "Under 2 (the Public Health Agency's guidelines).", BR: "Under 2.", TWN: "Under 2.", WHO: "Under 1 year." },
    note: "Video calls with family: Ireland's HSE, the American Academy of Pediatrics, Raising Children Network, Germany's centre and Singapore's Health Promotion Board say these are fine; Santé publique France says short video calls are fine after 18 months. Germany's centre: if screens can't be avoided with older children around, stay with your baby.",
    carriedFrom: from03("S1") },
  { id: "S3", section: "screens", text: "Turn off background TV and radio when you play and talk with your baby.",
    says: { HSE: [...HC, ...HS], SPF: SE, HPB: T },
    range: { HSE: "0 to 12 months; all ages", SPF: NONE, HPB: "under 18 months" },
    note: "Santé publique France: no screen on in the room where your baby sleeps.",
    carriedFrom: from03("S3") },
  { id: "S4", section: "screens", text: "Don't use a screen to keep your baby busy or calm.",
    says: { HSE: HS, SPF: SE, NZFH: ZM },
    range: { HSE: "all ages", SPF: "under 3", NZFH: "under 3" },
    note: "Santé publique France suggests putting your baby somewhere safe near you with toys while you keep an eye on them, or keeping them beside you while you work.",
    carriedFrom: from03("S4") },

  // Development
  { id: "N1", section: "normal", text: "Every baby develops at their own pace.",
    says: { NHS: NFS, AAP: AM, RCN: [...RM, ...RT], NL: NT, SPF: SET },
    range: { NHS: "0 to 6 months (talking)", AAP: M47, RCN: M312, NL: NONE, SPF: NONE },
    note: "This doesn't mean waiting if something worries you. The same bodies say to talk to your doctor, health visitor or child health nurse if you're worried about how your baby is developing, moving, hearing or starting to make sounds: bodies' own pages on the signs to get checked are linked below.",
    carriedFrom: from03("N1") },
  { id: "N3", section: "normal", text: "Dropping, banging and throwing things on purpose is play and learning, however tiresome.",
    says: { AAP: AC, "1177": T, UY: T },
    range: { AAP: M47, "1177": M46, UY: M47 },
    note: "The Canadian Paediatric Society, UNICEF and Santé publique France describe this for older babies, from about 6 to 9 months." },
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Development" },
  { id: "bonding", theme: "bonding", title: "Closeness and bonding" },
  { id: "talking", theme: "talking", title: "Talking, singing and reading" },
  { id: "play", theme: "play", title: "Play and toys" },
  { id: "moving", theme: "moving", title: "Tummy time and moving" },
  { id: "screens", theme: "screens", title: "Screens" },
];

// Signposts: bodies' own pages on when to get a baby's development, hearing or speech checked (not restated here).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [
  { section: "normal", kind: "development", says: { NHS: NLT, AAP: AL, RCN: RT, SPF: SLG } },
];

/** This topic, for the age page (themes.ts, age-3-6m.ts). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "play", title: "Play and development", sections: SECTIONS, points: POINTS, bodies: BODIES, translated: TRANSLATED,
  BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aap-language-4-7m", body: "AAP", flag: "last updated in 2009, so older than 10 years" },
  { ref: "nhs-first-sounds-0-6m", body: "NHS", flag: "no date shown" },
  { ref: "nji-baby-spel", body: "NL", flag: "no date shown" },
  { ref: "nji-baby-hechting", body: "NL", flag: "no date shown" },
  { ref: "nji-baby-taal", body: "NL", flag: "no date shown" },
  { ref: "aep-juego-juguetes", body: "AEP", flag: "no date shown" },
  { ref: "aep-ejercicios", body: "AEP", flag: "no date shown" },
  { ref: "nzfh-spiele", body: "NZFH", flag: "no date shown" },
  { ref: "nzfh-kommunizieren", body: "NZFH", flag: "no date shown" },
  { ref: "nzfh-bindung", body: "NZFH", flag: "no date shown" },
  { ref: "nzfh-medien", body: "NZFH", flag: "no date shown" },
  { ref: "unicef-attachment", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-baby-tips", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-science-of-play", body: "UNICEF", flag: "no date shown" },
  { ref: "hpb-screen-use", body: "HPB", flag: "no date shown" },
  { ref: "ucc-hola-bebe", body: "UY", flag: "no date shown; the PDF was made in October 2019" },
];

// References this module cites that references.json doesn't hold yet (the 3–6 months band's own PR adds them):
// the owner's copy of each is filed and its SHA-256 is in the project file parenting/owner-copies-3-6m.tsv.
// The crying module uses the same ids for aap-emotional-social-4-7m, rcn-baby-behaviour-3-12m and rcn-bonding-3-12m.
export const NEW_REFERENCES: { id: string; file: string }[] = [
  { id: "nhs-first-sounds-0-6m", file: "nhs_first-sounds-0-6m.html" },
  { id: "nhs-play-ideas", file: "nhs_baby-toddler-play-ideas.html" },
  { id: "nhs-learn-to-talk", file: "nhs_help-your-baby-learn-to-talk.html" },
  { id: "hse-support-development-0-12m", file: "hse_support-development-0-12-months.html" },
  { id: "hse-communication-0-12m", file: "hse_communication-0-12-months.html" },
  { id: "hse-screen-time", file: "hse_screen-time.html" },
  { id: "hse-attachment-bonding", file: "hse_attachment-bonding.html" },
  { id: "aap-emotional-social-4-7m", file: "aap_emotional-social-4-7m.html" },
  { id: "aap-cognitive-4-7m", file: "aap_cognitive-4-7m.html" },
  { id: "aap-language-4-7m", file: "aap_language-4-7m.html" },
  { id: "aap-movement-4-7m", file: "aap_movement-4-7m.html" },
  { id: "cps-attachment", file: "cps_attachment.html" },
  { id: "rcn-bonding-3-12m", file: "rcn_bonding-babies-3-12-months.html" },
  { id: "rcn-movement-play-babies", file: "rcn_movement-play-babies.html" },
  { id: "rcn-talking-play-babies", file: "rcn_talking-play-babies.html" },
  { id: "rcn-playing-with-babies", file: "rcn_playing-with-babies.html" },
  { id: "rcn-baby-behaviour-3-12m", file: "rcn_baby-behaviour-3-12-months.html" },
  { id: "spf-etapes", file: "spf_etapes-du-developpement.html" },
];
