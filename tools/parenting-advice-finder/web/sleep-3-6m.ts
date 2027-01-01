// Sleep and settling, 3–6 months: what public health and professional bodies advise parents.
// 5 Dec 2026: first pass, the independent check's recommendations (R1–R25, S1–S7) and a point-by-point review after
// it. The owner delegated the open review decisions on 5 Dec 2026 ("make a judgement call, for all parenting
// reviews"); Claude made them, and each is in ../DECISIONS.md with its reason. On the 3 to 6 months page
// (age-3-6m.ts) since the owner approved the preview and the merge on 5 Dec 2026.
// Each tick was read in the owner's copy; the exact words are in the project file
// parenting/sleep-3-6m-first-pass-quotes.md, the scope doc tab "Sleep 3–6m: working table" and the check's findings.
// Age rule (DECISIONS.md, 5 Dec 2026): advice counts if its band covers all of 3–6 months, starts at 4 months and
// runs to 6 months or later, or lies wholly inside 3–6 months (Denmark's "4-5 måneder"); a band that starts at birth
// and ends before 6 months doesn't count. Undated advice counts only where the text doesn't limit it to another age. Each body's
// own range is in "range" ("no age given" where the page states none). Safe-sleep points carried from 0–3 months carry
// no range: most cite pages that say they are for the first year; 1177, Taiwan, NJi, Santé publique France and Uruguay
// give no such age, and are kept where the line used isn't limited to a younger age (DECISIONS.md, 6 Dec 2026).
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; numbers only per body in "detail"; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "NL" | "SST" | "AEP" | "SPF" | "NZFH" | "HPB" | "1177" | "HNZ" | "BR" | "TWN"
  | "UY" | "CFA" | "UNICEF" | "WHO";
export type Body = BodyOf<BodyCode>;

// One entry per independent body. Brazil's sleep text is in the newborn part of its handbook, so it is counted only
// for two lines in the handbook's accident list for birth to 6 months (printed p. 61): X10 and X38, added by the
// open-items check of 6 Dec 2026. HSE's newborn sleep page, RCN's newborn sleep page, UNICEF's newborn sleep page and the New Zealand
// 0–3 months poster are not cited here, because they are written for younger babies.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-helping-baby-sleep", "nhs-sids"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-sleep-3-6m", "hse-back-to-sleep-0-6m", "hse-cot-death"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-getting-baby-to-sleep", "aap-safe-sleep"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-healthy-sleep", "cps-safe-sleep"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-settle-3-6m", "rcn-sleep-2-12m", "rcn-responsive-settling", "rcn-safe-sleep", "rcn-giving-bottle"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-baby-slapen"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-sunde-boern-2019", "sst-forebyg-vuggedoed-2023"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-sueno-bebes", "aep-smsl"] },
  { code: "SPF", name: "Santé publique France", country: "France", refs: ["spf-sommeil-bebe"] },
  { code: "NZFH", name: "National Centre for Early Prevention", country: "Germany", refs: ["nzfh-schlaf"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-baby-sleep"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-barns-somn", "se-1177-plotslig-spadbarnsdod"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012", "healthnz-he1099"] },
  { code: "BR", name: "Ministry of Health (Ministério da Saúde)", country: "Brazil", refs: ["br-caderneta-crianca-7ed"] },
  { code: "TWN", name: "Health Promotion Administration", country: "Taiwan", refs: ["hpa-child-health-handbook-2026"] },
  { code: "UY", name: "Uruguay Crece Contigo and the Ministry of Public Health", country: "Uruguay", refs: ["ucc-hola-bebe"] },
  { code: "CFA", name: "Children and Families Agency", country: "Japan", refs: ["cfa-safe-sleep"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-baby-sleep"] },
  { code: "WHO", name: "World Health Organization", country: "International", refs: ["who-pa-sleep-under5-2019"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "SST", "AEP", "SPF", "NZFH", "1177", "BR", "TWN", "UY", "CFA"];

export type Section =
  | "normal" | "nightfeeds" | "settling" | "daynight" | "yourself" | "help"
  | "position" | "where" | "bedding" | "temperature" | "smoke" | "bedshare" | "out" | "other";
export type Point = PointOf<BodyCode, Section>;

const T = true;
const H36 = ["hse-sleep-3-6m"], H06 = ["hse-back-to-sleep-0-6m"], HBOTH = ["hse-sleep-3-6m", "hse-back-to-sleep-0-6m"];
const RSET = ["rcn-settle-3-6m"], R212 = ["rcn-sleep-2-12m"], RRESP = ["rcn-responsive-settling"];
const NHSS = ["nhs-helping-baby-sleep"], AAPS = ["aap-getting-baby-to-sleep"], CPSS = ["cps-healthy-sleep"];
const AEPS = ["aep-sueno-bebes"], SE = ["se-1177-barns-somn"], SSTB = ["sst-sunde-boern-2019"], NZB = ["healthnz-he7012"];
const NONE = "no age given";

export const POINTS: Point[] = [
  // What is usual
  { id: "W1", section: "normal", text: "Most babies this age sleep about 12 to 16 hours in 24 hours, naps included. The figures differ between bodies.",
    says: { HSE: H36, CPS: CPSS, RCN: R212, SST: SSTB, SPF: T, HPB: T, "1177": SE, HNZ: NZB, UNICEF: T, WHO: T },
    range: { HSE: "3 to 6 months", CPS: "4 to 12 months", RCN: "3 to 6 months", SST: "4 to 5 months", SPF: "4 to 11 months", HPB: "4 to 6 months", "1177": "4 to 11 months", HNZ: "4 to 12 months", UNICEF: "4 to 11 months", WHO: "4 to 11 months" },
    detail: {
      HSE: "Between 12 and 14 hours, across the day and night.",
      CPS: "12 to 16 hours; an average of 14 hours a day, but anything less or more can be normal for your baby.",
      RCN: "Most babies sleep for 12 to 15 hours.",
      SST: "About 14 to 15 hours in all.",
      SPF: "Between 12 and 16 hours.",
      HPB: "12 to 15 hours.",
      "1177": "12 to 16 hours; under one year there is a very large difference between babies.",
      HNZ: "12 to 15 hours of good quality sleep, including daytime sleeps.",
      UNICEF: "Between 12 and 15 hours.",
      WHO: "12 to 16 hours of good quality sleep, including naps.",
    } },
  { id: "W2", section: "normal", text: "How much babies sleep varies a lot from baby to baby.",
    says: { NHS: NHSS, CPS: CPSS, RCN: R212, NL: T, SST: SSTB, SPF: T, NZFH: T, "1177": SE },
    range: { NHS: NONE, CPS: "4 to 12 months", RCN: "2 to 12 months", NL: NONE, SST: NONE, SPF: NONE, NZFH: NONE, "1177": "under 1 year" },
    note: "Raising Children Network gives a guide: a baby who is wakeful and contented is probably getting enough sleep; a baby who is wakeful and grizzly might need more.",
    carriedFrom: { band: "0-3m", topic: "sleep", id: "W2" } },
  { id: "W3", section: "normal", text: "Night sleeps get longer at this age. Some babies sleep 5 hours or more at a stretch, but not all, and it varies a lot.",
    says: { NHS: NHSS, HSE: HBOTH, RCN: R212, NL: T, SST: SSTB, SPF: T, HPB: T },
    range: { NHS: "3 to 6 months", HSE: "3 to 6 months", RCN: "3 to 6 months", NL: "around 3 months", SST: "4 to 5 months", SPF: "around 3 to 4 months", HPB: "4 to 6 months" },
    detail: {
      NHS: "Some babies may sleep for 5 to 8 hours or longer at night, but not all.",
      HSE: "Your baby will sleep for longer at night; babies often begin to sleep more between 12am and 5am from around 3 months.",
      RCN: "Some babies might be having long sleeps of 6 hours at night by the time they're 6 months old.",
      NL: "Babies around 3 months can sleep through for longer, mostly at night; many still need their parents to fall asleep and still wake a lot.",
      SST: "At night often up to 4 to 5 hours at a stretch; 'sleeping through' means about 5 hours. Breastfed babies usually sleep in slightly shorter stretches.",
      SPF: "Most babies can sleep 5 to 6 hours in a row at night at around 3 to 4 months, but this varies a lot between children and can take several more months.",
      HPB: "At night they tend to stay asleep for longer periods.",
    } },
  { id: "W4", section: "normal", text: "Waking at night is still normal at this age, and many babies still feed at night.",
    says: { NHS: NHSS, HSE: HBOTH, RCN: [...RSET, ...R212], NL: T, HPB: T, UNICEF: T },
    range: { NHS: "3 to 6 months", HSE: "3 to 6 months / under 6 months", RCN: "3 to 6 months / under 6 months", NL: NONE, HPB: "4 to 6 months", UNICEF: NONE },
    detail: {
      NHS: "As your baby grows, they'll need fewer night feeds.",
      HSE: "It is normal for them to wake for a short time during the night. Babies under 6 months may wake up for feeds during the night.",
      RCN: "You can expect that your baby will still wake at least once each night. Most babies under 6 months of age still need overnight feeds and help to settle in the night.",
      NL: "Even once a day and night rhythm develops, babies still wake at night sometimes, from hunger, cramps or a dirty nappy.",
      HPB: "Most will still wake up at least once a night.",
      UNICEF: "There is no magic age for when your baby gets a full night's rest.",
    } },
  { id: "W5", section: "normal", text: "A day and night rhythm settles at different ages: bodies say from about 3 to 4 months, or by about 6 months.",
    says: { HSE: H36, AAP: AAPS, RCN: RSET, NL: T, SST: SSTB, AEP: AEPS, NZFH: T, "1177": SE },
    range: { HSE: "3 to 4 months", AAP: "about 4 months", RCN: "from 3 to 4 months", NL: "from 10 to 12 weeks", SST: "4 to 5 months", AEP: "until about 6 months", NZFH: "the first six months", "1177": "from 4 months" },
    detail: {
      HSE: "At 3 to 4 months, babies begin to settle into a sleep and wake routine.",
      AAP: "Babies do not have regular sleep cycles until about 4 months of age.",
      RCN: "From 3 to 4 months of age, babies start to have their longest sleep at night.",
      NL: "From 10 to 12 weeks a day and night pattern begins.",
      SST: "At around 4 to 5 months the daily rhythm begins to be more stable, especially with regular sleep habits.",
      AEP: "Babies have no regular sleep rhythm until about 6 months.",
      NZFH: "In the first six months most children find their rhythm between sleeping and being awake.",
      "1177": "From 4 months most have a fairly stable daily rhythm and know day from night, but how many hours babies sleep, and when, differs a lot.",
    } },
  { id: "W6", section: "normal", text: "Most babies this age have two or three naps a day; one body says three to four.",
    says: { CPS: CPSS, RCN: R212, SST: SSTB, HPB: T },
    range: { CPS: "4 to 12 months", RCN: "3 to 6 months", SST: "4 to 5 months", HPB: "4 to 6 months" },
    detail: {
      CPS: "By 4 months, most babies need three naps a day: morning, afternoon and early evening.",
      RCN: "Babies might start moving towards 2 to 3 daytime sleeps of up to 2 hours each.",
      SST: "Three to four sleeps in the day.",
      HPB: "Typically 2 to 3 naps lasting up to two hours each.",
    },
    note: "Two bodies give hours, not a number of naps: Ireland's Health Service Executive (3 to 6 months) about 3 to 4 hours of naps in the day, each about 1.5 to 2 hours; 1177 (4 to 11 months) 3 to 6 hours of sleep in the day." },
  { id: "W7", section: "normal", text: "Sleep patterns keep changing in the first year, and a spell of waking more is a normal part of development.",
    says: { NHS: NHSS, RCN: R212, HPB: T, "1177": SE, UNICEF: T },
    range: { NHS: NONE, RCN: "2 to 12 months", HPB: "4 to 6 months", "1177": "4 to 11 months", UNICEF: NONE },
    note: "Singapore's Health Promotion Board puts a spell of worse sleep at around four months, and says first to make sure your baby isn't sick; its page says when to see a doctor. NHS: growth spurts, teething and illnesses can all affect how your baby sleeps. The Netherlands Youth Institute says sleep problems are usually temporary and pass after some weeks or months. If you are worried, see When to get help." },

  // Night feeds
  { id: "N1", section: "nightfeeds", alsoIn: ["normal"], text: "Babies under about 6 months may still need a feed at night. From about 6 months or later, some no longer do.",
    says: { NHS: NHSS, HSE: H06, RCN: [...RSET, ...R212], NL: T },
    detail: {
      NHS: "For some babies aged 6 months to a year, night feeds may no longer be necessary.",
      HSE: "Babies under 6 months may wake up for feeds during the night. When babies are fully on solid foods, you can phase out night feeds.",
      RCN: "In the first 6 months of life, babies need to wake at night to feed. From around 6 months of age, if your baby is growing and developing well, it's OK to think about night weaning; there's no hurry.",
      NL: "After about 6 months babies can go longer and longer at night without a feed, especially if they drink enough in the day.",
    },
    // Santé publique France is not counted: its sentence describes a 5 to 6 hour stretch (see W3), not when feeds can
    // stop. 1177 is then the only body with an earlier age: one body's view, in the note (DECISIONS.md, 5 Dec 2026).
    // The note gives the whole French sentence, feeding included (open-items check, 6 Dec 2026). Its sentence on
    // weight gain is this site's own signpost, not a body's words (DECISIONS.md, 6 Dec 2026).
    note: "No body says you must stop night feeds at any age. One body's view differs: Sweden's 1177 says that from 4 to 6 months babies don't usually need food at night, as long as they are gaining enough weight, and that you can go on feeding at night. Whether your baby is gaining enough weight is for your health visitor, nurse or doctor. Santé publique France doesn't say when night feeds can stop: it describes most babies, at around 3 to 4 months, gradually no longer waking and feeding at night and sleeping 5 to 6 hours in a row, and says this varies a lot from child to child and can take several more months." },
  { id: "N2", section: "nightfeeds", text: "If your baby wakes at night and is hungry, feed them.",
    says: { HSE: HBOTH, RCN: RSET, AEP: AEPS, SPF: T, HPB: T },
    range: { HSE: "3 to 6 months / 0 to 6 months", RCN: "3 to 6 months", AEP: NONE, SPF: NONE, HPB: "4 to 6 months" },
    note: "Santé publique France: a baby doesn't always wake because they are hungry; they may need a cuddle and reassurance." },
  { id: "N3", section: "nightfeeds", safety: true, text: "Don't put your baby to bed with a bottle.",
    says: { CPS: CPSS, RCN: ["rcn-giving-bottle"], SPF: T, HNZ: NZB },
    range: { CPS: "4 to 12 months", RCN: "0 to 12 months", SPF: NONE, HNZ: "6 weeks to 6 months" },
    detail: { CPS: "This can lead to choking or tooth decay.", SPF: "It can get your baby used to needing food to fall asleep, and it raises the risk of tooth decay." } },

  // Settling to sleep
  { id: "S1", section: "settling", text: "A short, calm bedtime routine, the same each evening, can help.",
    says: { NHS: NHSS, HSE: HBOTH, CPS: CPSS, RCN: RSET, NL: T, SST: SSTB, AEP: AEPS, SPF: T, HPB: T, "1177": SE, HNZ: NZB, UY: T },
    range: { NHS: NONE, HSE: "3 to 6 months", CPS: "4 to 12 months", RCN: "3 to 6 months", NL: NONE, SST: "4 to 5 months", AEP: NONE, SPF: "as your baby grows", HPB: "4 to 6 months", "1177": NONE, HNZ: "6 weeks to 6 months", UY: NONE },
    note: "Raising Children Network: when it feels right for your baby and you; in the early months it's important to be flexible. The Danish Health Authority: no more than 10 to 15 minutes.",
    carriedFrom: { band: "0-3m", topic: "sleep", id: "S9" } },
  { id: "S2", section: "settling", text: "Put your baby down drowsy but awake.",
    says: { HSE: HBOTH, AAP: AAPS, RCN: RSET, AEP: AEPS, HPB: T },
    range: { HSE: "3 to 6 months / 0 to 6 months", AAP: "4 months and older", RCN: "3 to 6 months", AEP: NONE, HPB: "4 to 6 months" },
    note: "If your baby cries, bodies say to comfort them: Raising Children Network, if grizzling becomes crying it's important to comfort your baby and help them settle; Singapore's Health Promotion Board, until your baby can soothe themselves, pick them up and hold them when they cry. Raising Children Network also says it's completely fine to rock or feed your baby to sleep if that suits you both: see the next point.",
    carriedFrom: { band: "0-3m", topic: "sleep", id: "S6" } },
  { id: "S3", section: "settling", text: "Bodies differ on feeding or rocking a baby to sleep at this age.",
    says: { HSE: HBOTH, AAP: AAPS, RCN: RSET, NL: T, SST: SSTB, AEP: AEPS },
    differ: [
      { text: "Avoid it, or begin to separate feeding or rocking from falling asleep.", bodies: ["HSE", "AAP", "SST", "AEP"] },
      { text: "Rocking or feeding to sleep is fine if it suits you both, or needing to be rocked or held to fall asleep is normal for babies under 6 months.", bodies: ["RCN", "NL"] },
    ],
    range: { HSE: "3 to 6 months / 0 to 6 months", AAP: "4 months and older", RCN: "3 to 6 months", NL: "up to 6 months", SST: "4 to 5 months", AEP: NONE },
    detail: {
      HSE: "Avoid feeding or rocking them to sleep. The same page says your baby may still go straight to sleep after a feed at this stage; Health Service Executive's 0 to 6 months page says rocking can be phased out from 6 months.",
      AAP: "If you hold babies or rock them to sleep, they may struggle to go back to sleep if they wake up during the night.",
      RCN: "It's completely fine to rock or feed your baby to sleep if this sleep association suits your baby and you. But if your baby gets upset when they wake in the night, it could be worth thinking about their sleep associations.",
      NL: "Young babies up to 6 months often need their parents to fall asleep, for example by being rocked or held. That is very normal baby behaviour.",
      SST: "You can now begin to teach your baby to fall asleep without the breast or bottle. If you think it is too early, wait until you are more ready.",
      AEP: "Your baby's last memory before falling asleep should be the cot, not the feed.",
    } },
  { id: "S4", section: "settling", text: "Babies this age often still need help to fall asleep, and that is normal.",
    says: { RCN: [...RSET, ...R212, ...RRESP], NL: T, SST: SSTB, NZFH: T, "1177": SE },
    range: { RCN: "3 to 6 months / 0 to 6 months", NL: "up to 6 months", SST: NONE, NZFH: "the first six months", "1177": "4 to 11 months" },
    detail: {
      RCN: "Most babies under 6 months of age still need overnight feeds and help to settle in the night. You can't spoil your baby by responding to their settling needs, for example by rocking, patting or speaking gently to them as they settle for sleep.",
      NL: "Young babies up to 6 months often need their parents to fall asleep. That is very normal baby behaviour.",
      SST: "Small children cry and sometimes find it hard to settle. That is quite normal: it doesn't mean your child is 'spoiled' or that you are doing it wrong; your child needs your calm and presence to become calm themselves.",
      NZFH: "Step by step babies fall asleep more by themselves. But some children find that harder, and sometimes need more help.",
      "1177": "New impressions and skills can mean your baby needs your help to calm down, for example when they wake at night.",
    },
    note: "On spoiling, the words are Raising Children Network's and the Danish Health Authority's; the other bodies don't mention it.",
    carriedFrom: { band: "0-3m", topic: "sleep", id: "S4" } },
  { id: "S5", section: "settling", text: "If your baby stirs or grizzles in their sleep, you can give them a short while to see if they settle.",
    says: { RCN: RSET, AEP: AEPS, SPF: T, HPB: T },
    range: { RCN: "3 to 6 months", AEP: NONE, SPF: NONE, HPB: "4 to 6 months" },
    detail: {
      RCN: "Give your baby 1 to 2 minutes to settle down. If the grizzling becomes crying, it's important to comfort your baby and help them settle.",
      AEP: "Wait a few minutes to see if they go back to sleep. If they stay unsettled or cry, pick them up to calm them and give them what they need.",
      SPF: "It is normal for a baby to move while asleep, and you don't usually need to step in.",
      HPB: "Wait a few minutes; respond when your baby continues to cry.",
    },
    note: "This is about stirring and grizzling. For a baby who is crying, see the next point. Germany's National Centre for Early Prevention says that not picking a child up straight away in light sleep helps them sleep through, but of an age when night terrors are typical, so it isn't counted here.",
    carriedFrom: { band: "0-3m", topic: "sleep", id: "S10" } },
  { id: "S14", section: "settling", text: "Bodies differ on how soon to go to a baby who is crying at sleep time or in the night: quickly, or after giving them a few minutes.",
    says: { HSE: H06, AAP: AAPS, RCN: RSET, NL: T, AEP: AEPS, HPB: T },
    differ: [
      { text: "Respond quickly; don't leave your baby crying for more than a few minutes.", bodies: ["HSE", "RCN"] },
      { text: "Don't go at once: give your baby a few minutes to settle, and go if the crying continues or they need you.", bodies: ["AAP", "NL", "AEP", "HPB"] },
    ],
    range: { HSE: "0 to 6 months", AAP: "4 months and older", RCN: "3 to 6 months", NL: NONE, AEP: NONE, HPB: "4 to 6 months" },
    detail: {
      HSE: "When your baby wakes in the night, try not to leave them crying for longer than a few minutes.",
      AAP: "Do not rush in to soothe a crying baby. Babies need time to put themselves back to sleep. Of course, you can attend to them, like feeding them, changing a dirty diaper or comforting them if they are sick, if needed.",
      RCN: "At night, respond to your baby's cries quickly and settle or feed baby as soon as you can.",
      NL: "Try the 5-minute rule: if your baby cries, wait 5 minutes before going back, go in calmly, give the dummy or a stroke, and leave again. Some babies cry themselves to sleep, and that is part of it; but if the crying gets very bad or goes on, check what is wrong and comfort your baby until they are calmer. NJi gives no age for this rule; the same page says babies up to 6 months often need their parents to fall asleep.",
      AEP: "If your baby stays unsettled or cries after a few minutes, pick them up to calm them and give them what they need: breast, care, affection.",
      HPB: "Respond only when your baby continues to cry; until your baby can soothe themselves, pick them up and hold them when they cry and gently pat them back to sleep.",
    } },
  { id: "S6", section: "settling", text: "Bodies differ on staying with your baby while they fall asleep.",
    says: { RCN: [...RRESP, ...RSET], NL: T, SST: SSTB, AEP: AEPS, HPB: T },
    differ: [
      { text: "Stay with your baby, with a hand on them or holding them.", bodies: ["RCN", "SST", "HPB"] },
      { text: "Leave the room, going back briefly if needed.", bodies: ["NL", "AEP"] },
    ],
    range: { RCN: "0 to 6 months / 3 to 6 months", NL: NONE, SST: "4 to 5 months", AEP: NONE, HPB: "4 to 6 months" },
    detail: {
      RCN: "Settling in arms, or hands-on settling in the cot; staying with your baby to calm them if they get frustrated will help them learn faster. Hands-on settling ends with leaving the room once you feel your baby relax, and Raising Children Network's 3 to 6 months page says putting your baby to bed drowsy but awake can help them learn to associate falling asleep with being in bed.",
      NL: "The 5-minute rule: put your baby to bed, and if they cry wait 5 minutes before going back in briefly.",
      SST: "After the bedtime routine, sit beside the cot and tell your baby you will stay until they are asleep. If they get upset, lay a calming hand on their tummy, rock them or pick them up for a while. Stay in the room.",
      AEP: "It is normal for babies to take about 20 to 30 minutes to fall asleep. It is not advisable for parents to be present during that time. Spanish Paediatric Association also says to pick up a baby who stays unsettled or cries: see the point above.",
      HPB: "Sit by your baby's side and gently stroke them.",
    },
    note: "The Danish Health Authority's general chapter on sleep, which gives no age, says either can work: sit and hold your baby's hand until they sleep, or leave the room and wait for them to fall asleep by themselves, whichever suits you and what your baby needs." },
  { id: "S7", section: "settling", text: "Watch for tired signs, such as yawning, rubbing eyes or fussing, and put your baby down when you see them.",
    says: { RCN: [...RSET, ...RRESP], NL: T, SST: SSTB, SPF: T, HPB: T, UY: T },
    range: { RCN: "3 to 6 months / 0 to 6 months", NL: NONE, SST: NONE, SPF: NONE, HPB: "4 to 6 months", UY: NONE },
    note: "Santé publique France: there is no point trying to impose set times. The Canadian Paediatric Society (4 to 12 months) says to keep a regular daytime and bedtime sleep schedule as much as possible, and the Netherlands Youth Institute to keep a regular day and night rhythm where you can. The Danish Health Authority: when your baby is tired, but not overtired.",
    carriedFrom: { band: "0-3m", topic: "sleep", id: "S1" } },
  { id: "S8", section: "settling", text: "Use the same place for sleep, so your baby learns it is where they sleep.",
    says: { HSE: H36, RCN: RSET, NL: T, AEP: AEPS },
    range: { HSE: "3 to 6 months", RCN: "3 to 6 months", NL: NONE, AEP: NONE },
    carriedFrom: { band: "0-3m", topic: "sleep", id: "S7" } },
  { id: "S9", section: "settling", text: "Ways to settle your baby include a soft voice, holding, stroking or patting, gentle rocking, a lullaby and a dummy.",
    says: { HSE: HBOTH, RCN: RRESP, NL: T, HPB: T, UNICEF: T },
    range: { HSE: "3 to 6 months / 0 to 6 months", RCN: "0 to 6 months", NL: NONE, HPB: "4 to 6 months", UNICEF: NONE },
    note: "Raising Children Network's patting starts with your baby on their side in the cot and ends with rolling them onto their back: after settling, always make sure your baby is lying on their back for sleep. Bodies differ on rocking or feeding a baby all the way to sleep: see the point on feeding or rocking to sleep.",
    carriedFrom: { band: "0-3m", topic: "sleep", id: "S5" } },
  { id: "S10", section: "settling", text: "If your baby will not settle, check simple needs: hunger, nappy, too hot or too cold.",
    says: { RCN: RRESP, NL: T, SST: SSTB },
    range: { RCN: "0 to 6 months", NL: NONE, SST: NONE },
    carriedFrom: { band: "0-3m", topic: "sleep", id: "S12" } },
  { id: "S11", section: "settling", text: "A sleep diary for a week or so can help you see your baby's pattern.",
    says: { RCN: R212, NZFH: T },
    range: { RCN: "2 to 12 months", NZFH: NONE },
    carriedFrom: { band: "0-3m", topic: "sleep", id: "S13" } },

  // Day and night
  { id: "D1", section: "daynight", text: "Keep nights calm, dim and quiet: feed and change with little light and talk, and no play.",
    says: { NHS: NHSS, HSE: HBOTH, AAP: AAPS, RCN: RSET, AEP: AEPS, SPF: T, HPB: T, UNICEF: T },
    range: { NHS: NONE, HSE: "3 to 6 months / 0 to 6 months", AAP: "all babies", RCN: "3 to 6 months", AEP: NONE, SPF: NONE, HPB: "4 to 6 months", UNICEF: NONE },
    note: "Ireland's Health Service Executive: change your baby's nappy at night only if it is dirty or very wet.",
    carriedFrom: { band: "0-3m", topic: "sleep", id: "D1" } },
  { id: "D2", section: "daynight", text: "By day, get daylight, go outdoors and keep play for daytime.",
    says: { NHS: NHSS, HSE: H36, AAP: AAPS, RCN: RSET, NL: T, SST: SSTB, SPF: T, HPB: T, "1177": SE },
    range: { NHS: NONE, HSE: "3 to 6 months", AAP: "all babies", RCN: "3 to 6 months", NL: NONE, SST: NONE, SPF: NONE, HPB: "4 to 6 months", "1177": NONE },
    note: "Ireland's Health Service Executive: bring your baby outdoors early in the day. The American Academy of Pediatrics also says to keep babies awake longer during the day, which it says helps them sleep for longer at night; the Danish Health Authority says to put your baby down when they are tired but not overtired, and Singapore's Health Promotion Board to act quickly on tired signs (see Settling to sleep). Germany's National Centre for Early Prevention says light only has a waking effect on babies from six months.",
    carriedFrom: { band: "0-3m", topic: "sleep", id: "D2" } },
  { id: "D3", section: "daynight", alsoIn: ["screens"], text: "Keep screens and blue light away from bedtime and the night.",
    says: { HSE: HBOTH, SPF: T, HPB: T, "1177": SE },
    range: { HSE: "3 to 6 months / 0 to 6 months", SPF: NONE, HPB: "4 to 6 months", "1177": NONE },
    carriedFrom: { band: "0-3m", topic: "sleep", id: "D4" } },
  { id: "D4", section: "daynight", text: "Wind down before bed: dim the lights and lower voices and activity.",
    says: { NHS: NHSS, HSE: H36, SST: SSTB, SPF: T, "1177": SE, UY: T },
    range: { NHS: NONE, HSE: "3 to 6 months", SST: NONE, SPF: NONE, "1177": NONE, UY: NONE },
    note: "Ireland's Health Service Executive suggests a wind down for an hour before bed." },
  { id: "D5", section: "daynight", alsoIn: ["calming"], text: "A dim, quiet room helps your baby settle; a soft night light is fine.",
    says: { HSE: HBOTH, RCN: [...RSET, ...RRESP], NL: T, HPB: T },
    range: { HSE: "3 to 6 months / 0 to 6 months", RCN: "3 to 6 months / 0 to 6 months", NL: NONE, HPB: "4 to 6 months" },
    note: "Ireland's Health Service Executive: use a dim yellow or red light at night, not a bright or blue one. Singapore's Health Promotion Board speaks of a dim room for naps.",
    carriedFrom: { band: "0-3m", topic: "sleep", id: "D3" } },

  // Coping, and when to get help
  { id: "P1", section: "yourself", text: "Rest when your baby sleeps, and share the nights or ask family or friends for help so you can rest.",
    says: { NHS: NHSS, RCN: R212, NL: T, AEP: AEPS, SPF: T, UNICEF: T },
    range: { NHS: NONE, RCN: "2 to 12 months", NL: NONE, AEP: NONE, SPF: NONE, UNICEF: NONE },
    carriedFrom: { band: "0-3m", topic: "sleep", id: "P1" } },
  { id: "P3", section: "yourself", safety: true, alsoIn: ["safety"], text: "If you feel angry or overwhelmed, put your baby down somewhere safe and take a short break.",
    says: { RCN: RRESP, HNZ: NZB, UNICEF: T },
    range: { RCN: "0 to 6 months", HNZ: "6 weeks to 6 months", UNICEF: NONE },
    note: "UNICEF: no matter how upset you feel, never shake, hit or shout at your baby.",
    carriedFrom: { band: "0-3m", topic: "sleep", id: "P3" } },
  { id: "P5", section: "help", text: "If you're worried about your baby's sleep, talk to your health visitor, nurse or doctor.",
    says: { NHS: NHSS, RCN: R212, NL: T, SPF: T, NZFH: T, "1177": SE, UNICEF: T },
    range: { NHS: NONE, RCN: "2 to 12 months", NL: NONE, SPF: NONE, NZFH: NONE, "1177": NONE, UNICEF: NONE },
    note: "Also for you: Raising Children Network says that if lack of sleep is affecting you mentally or emotionally, it's a good idea to talk with your GP or another health professional.",
    carriedFrom: { band: "0-3m", topic: "sleep", id: "P5" } },

  // Safe sleep. X3, X6, X23, X29 and X38 are worded for this age; the rest are carried from 0–3 months, with each body
  // kept only where its page covers this age (check S1–S7), and each tick re-read in the owner's copy on 6 Dec 2026
  // (findings C1–C6: 1177 off X25, NJi off X6).
  {"id":"X1","section":"position","safety":true,"text":"Put your baby on their back for every sleep, day and night.","says":{"1177":["se-1177-plotslig-spadbarnsdod"],"NHS":["nhs-sids"],"HSE":["hse-cot-death"],"AAP":["aap-safe-sleep"],"CPS":["cps-safe-sleep"],"RCN":["rcn-safe-sleep"],"SST":["sst-forebyg-vuggedoed-2023"],"AEP":["aep-smsl"],"SPF":["spf-sommeil-bebe"],"NZFH":["nzfh-schlaf"],"HNZ":["healthnz-he1099"],"TWN":["hpa-child-health-handbook-2026"],"UY":["ucc-hola-bebe"],"CFA":["cfa-safe-sleep"],"UNICEF":["unicef-baby-sleep"]},"carriedFrom":{"band":"0-3m","topic":"sleep","id":"X1"}},
  {"id":"X2","section":"position","safety":true,"text":"Side-sleeping is not safe.","says":{"1177":["se-1177-plotslig-spadbarnsdod"],"HSE":["hse-cot-death"],"AAP":["aap-safe-sleep"],"SST":["sst-forebyg-vuggedoed-2023"],"AEP":["aep-smsl"]},"carriedFrom":{"band":"0-3m","topic":"sleep","id":"X2"}},
  {"id":"X37","section":"position","safety":true,"text":"Back sleeping is safest even for babies who spit up a lot: healthy babies don't choke from lying on their backs.","says":{"AAP":["aap-safe-sleep"],"CPS":["cps-safe-sleep"]},"note":"The American Academy of Pediatrics says flat on their backs, and that no surface that slopes more than 10 degrees is safe for sleep: for wedges and inclined sleepers, see Bedding. Ireland's Health Service Executive gives a related fact: cot death isn't caused by vomiting or choking. Spitting up a lot, and reflux, are for your health visitor, nurse or doctor to advise on: see Feeding.","detail":{"AAP":"Babies will not choke when they're on their backs, because their airway anatomy and gag reflex keep that from happening. Even babies with reflux disease (GERD) should sleep flat on their backs.","CPS":"Even babies who spit up a lot are safer sleeping on their backs. Healthy babies will naturally swallow or cough up fluids."},"carriedFrom":{"band":"0-3m","topic":"sleep","id":"X37"}},
  { id: "X3", section: "position", safety: true, text: "Always put your baby down to sleep on their back. Once they can roll both ways by themselves, you don't need to turn them back if they roll over in their sleep; keep the cot clear.",
    says: { NHS: ["nhs-sids"], AAP: ["aap-safe-sleep"], CPS: ["cps-safe-sleep"], RCN: ["rcn-safe-sleep"], SST: ["sst-forebyg-vuggedoed-2023"], HNZ: NZB, UNICEF: T },
    note: "NHS: until then, move your baby onto their back if they roll. Raising Children Network gives 4 to 6 months for rolling easily both ways; Health New Zealand says babies may begin to roll from back to front at 5 or 6 months. The American Academy of Pediatrics and Health New Zealand: only as long as the cot is free of pillows, soft toys, bumpers and blankets.",
    carriedFrom: { band: "0-3m", topic: "sleep", id: "X3" } },
  {"id":"X4","section":"position","safety":true,"text":"Give your baby tummy time while awake and watched.","says":{"1177":["se-1177-plotslig-spadbarnsdod"],"AAP":["aap-safe-sleep"],"NL":["nji-baby-slapen"],"SST":["sst-forebyg-vuggedoed-2023"],"AEP":["aep-smsl"],"HPB":["hpb-baby-sleep"],"WHO":["who-pa-sleep-under5-2019"]},"note":"Two bodies give an amount. WHO: at least 30 minutes a day, spread through the day, for babies who aren't yet mobile. The American Academy of Pediatrics: at least 15 to 30 minutes a day by the time your baby is 7 weeks old.","carriedFrom":{"band":"0-3m","topic":"sleep","id":"X4"}},
  {"id":"X5","section":"position","safety":true,"text":"To avoid a flat head, alternate which way your baby's head faces when on their back.","says":{"1177":["se-1177-plotslig-spadbarnsdod"],"SST":["sst-forebyg-vuggedoed-2023"]},"note":"Taiwan: no pillows for babies under 1, even ones with a hollow or hole in the middle. For pillows and positioners in the cot, see Bedding.","carriedFrom":{"band":"0-3m","topic":"sleep","id":"X5"}},
  { id: "X6", section: "where", safety: true, text: "Keep your baby's cot in your room for at least the first 6 months.",
    says: { NHS: ["nhs-sids", "nhs-helping-baby-sleep"], HSE: ["hse-cot-death"], AAP: ["aap-safe-sleep"], CPS: ["cps-safe-sleep"], RCN: ["rcn-safe-sleep"], SST: ["sst-forebyg-vuggedoed-2023"], AEP: ["aep-smsl"], SPF: T, HNZ: NZB, TWN: T, CFA: T, UNICEF: T },
    note: "How long differs: at least 6 months (NHS, Ireland's Health Service Executive, the American Academy of Pediatrics, the Canadian Paediatric Society, Santé publique France, UNICEF); 6 months to a year (Raising Children Network, the Danish Health Authority; Singapore's Health Promotion Board, quoting the American Academy of Pediatrics, says at least 6 months, preferably a year); Health New Zealand's book says for the first 6 months in one place, and gives the same advice with no end age elsewhere, including in its chapter for 6 to 12 months. The Spanish Paediatric Association, Taiwan and Children and Families Agency give no end age. The Netherlands Youth Institute (NJi) isn't counted here: it says that in the first few months your baby can sleep in their own cot in your bedroom, and can get used to their own room from about 6 months.",
    carriedFrom: { band: "0-3m", topic: "sleep", id: "X6" } },
  {"id":"X7","section":"where","safety":true,"text":"Use a firm, flat mattress that fits the cot, with a fitted sheet.","says":{"1177":["se-1177-plotslig-spadbarnsdod"],"NHS":["nhs-sids"],"HSE":["hse-cot-death"],"AAP":["aap-safe-sleep"],"CPS":["cps-safe-sleep"],"RCN":["rcn-safe-sleep"],"SST":["sst-forebyg-vuggedoed-2023"],"AEP":["aep-smsl"],"SPF":["spf-sommeil-bebe"],"HNZ":["healthnz-he1099"],"TWN":["hpa-child-health-handbook-2026"],"UY":["ucc-hola-bebe"],"CFA":["cfa-safe-sleep"],"UNICEF":["unicef-baby-sleep"]},"carriedFrom":{"band":"0-3m","topic":"sleep","id":"X7"}},
  {"id":"X31","section":"where","safety":true,"text":"Use a cot that meets safety standards, and follow its instructions.","says":{"AAP":["aap-safe-sleep"],"CPS":["cps-safe-sleep"],"RCN":["rcn-safe-sleep"],"SPF":["spf-sommeil-bebe"],"CFA":["cfa-safe-sleep"]},"carriedFrom":{"band":"0-3m","topic":"sleep","id":"X31"}},
  { id: "X38", section: "where", safety: true, text: "As your baby becomes more mobile, check the cot is still safe.",
    says: { "1177": SE, HNZ: NZB, BR: T },
    range: { "1177": "4 to 11 months", HNZ: "6 weeks to 6 months", BR: "birth to 6 months" },
    detail: {
      "1177": "So your baby can't fall out, a cot with a lowered base and high sides is good.",
      HNZ: "Bars between 50 mm and 95 mm apart, a mattress that fits with no gaps, and the cot away from blind and curtain cords.",
      BR: "Give the cot and playpen high side rails, with bars at most 6 cm apart.",
    } },
  {"id":"X8","section":"bedding","safety":true,"text":"Don't use nests, pods, positioners, wedges or inclined sleepers.","says":{"NHS":["nhs-sids"],"HSE":["hse-cot-death"],"AAP":["aap-safe-sleep"],"CPS":["cps-safe-sleep"],"RCN":["rcn-safe-sleep"],"CFA":["cfa-safe-sleep"]},"note":"Nursing pillows: Singapore's Health Promotion Board says don't let your baby fall asleep on nursing pillows or pillow-like lounging pads; the American Academy of Pediatrics says don't use products for sleep that aren't sold for infant sleep, and its examples are a branded nursing pillow and a branded lounger. Hammocks: the Canadian Paediatric Society lists baby hammocks among products it doesn't recommend for sleep, and Singapore's Health Promotion Board says baby hammocks and sarong cradles aren't safe for babies to sleep in unsupervised. The Canadian Paediatric Society also lists bedside sleepers that attach to an adult bed.","carriedFrom":{"band":"0-3m","topic":"sleep","id":"X8"}},
  {"id":"X9","section":"bedding","safety":true,"text":"Keep the cot clear: no pillows, duvets, bumpers, soft toys or loose bedding.","says":{"NHS":["nhs-sids"],"HSE":["hse-cot-death"],"AAP":["aap-safe-sleep"],"CPS":["cps-safe-sleep"],"RCN":["rcn-safe-sleep"],"SST":["sst-forebyg-vuggedoed-2023"],"AEP":["aep-smsl"],"SPF":["spf-sommeil-bebe"],"NZFH":["nzfh-schlaf"],"HNZ":["healthnz-he1099"],"TWN":["hpa-child-health-handbook-2026"],"UY":["ucc-hola-bebe"],"CFA":["cfa-safe-sleep"],"UNICEF":["unicef-baby-sleep"]},"note":"The Danish Health Authority: no pillow, loose blankets or toys; it suggests a light baby duvet (see the blankets point). The American Academy of Pediatrics: no weighted blankets, sleepers, swaddles or other weighted objects on or near your baby. Surfaces: Raising Children Network lists sheepskin or lamb's wool underlays, beanbags and waterbeds as unsafe to sleep on; Germany's National Centre for Early Prevention says pillows and fur rugs don't belong in a baby's bed.","carriedFrom":{"band":"0-3m","topic":"sleep","id":"X9"}},
  {"id":"X10","section":"bedding","safety":true,"text":"Keep your baby's face and head uncovered.","says":{"1177":["se-1177-plotslig-spadbarnsdod"],"NHS":["nhs-sids"],"HSE":["hse-cot-death"],"RCN":["rcn-safe-sleep"],"SPF":["spf-sommeil-bebe"],"HNZ":["healthnz-he1099"],"BR":["br-caderneta-crianca-7ed"],"TWN":["hpa-child-health-handbook-2026"],"UY":["ucc-hola-bebe"],"UNICEF":["unicef-baby-sleep"]},"range":{"BR":"birth to 6 months"},"carriedFrom":{"band":"0-3m","topic":"sleep","id":"X10"}},
  {"id":"X11","section":"bedding","safety":true,"text":"Put your baby feet to foot: feet at the bottom of the cot.","says":{"NHS":["nhs-sids"],"HSE":["hse-cot-death"],"RCN":["rcn-safe-sleep"],"SST":["sst-forebyg-vuggedoed-2023"]},"carriedFrom":{"band":"0-3m","topic":"sleep","id":"X11"}},
  {"id":"X12","section":"bedding","safety":true,"text":"Blankets: bodies differ on whether a light blanket can be used.","says":{"NHS":["nhs-sids"],"HSE":["hse-cot-death"],"AAP":["aap-safe-sleep"],"CPS":["cps-safe-sleep"],"RCN":["rcn-safe-sleep"],"SST":["sst-forebyg-vuggedoed-2023"],"SPF":["spf-sommeil-bebe"],"UY":["ucc-hola-bebe"],"CFA":["cfa-safe-sleep"]},"differ":[{"text":"No blankets.","bodies":["AAP","CPS","SPF","CFA"]},{"text":"A light blanket, or a light baby duvet, can be used.","bodies":["NHS","HSE","RCN","SST","UY"]}],"note":"Bodies that allow a blanket say it must not be loose. Ireland's Health Service Executive: tuck blankets in loosely but securely, no higher than your baby's shoulders, with your baby's feet at the foot of the cot. NHS: no loose blankets. Raising Children Network: lightweight coverings tucked in securely at your baby's chest level, with their feet at the bottom of the cot, or a safe infant sleeping bag instead. The Danish Health Authority: avoid loose blankets; a light baby duvet that fits the cot.","detail":{"SST":"A light baby duvet the baby can kick off.","UY":"Make sure the head can't slip under the blanket or sheet, so it assumes one is used."},"carriedFrom":{"band":"0-3m","topic":"sleep","id":"X12"}},
  {"id":"X13","section":"bedding","safety":true,"text":"If you use a baby sleeping bag, make sure it's the right size so your baby can't slip down inside.","says":{"CPS":["cps-safe-sleep"],"SPF":["spf-sommeil-bebe"],"NZFH":["nzfh-schlaf"]},"carriedFrom":{"band":"0-3m","topic":"sleep","id":"X13"}},
  {"id":"X14","section":"temperature","safety":true,"text":"Don't let your baby get too hot: no extra layers and no hat indoors.","says":{"1177":["se-1177-plotslig-spadbarnsdod"],"NHS":["nhs-sids"],"HSE":["hse-cot-death"],"AAP":["aap-safe-sleep"],"CPS":["cps-safe-sleep"],"RCN":["rcn-safe-sleep"],"SST":["sst-forebyg-vuggedoed-2023"],"AEP":["aep-smsl"],"TWN":["hpa-child-health-handbook-2026"],"CFA":["cfa-safe-sleep"],"UNICEF":["unicef-baby-sleep"]},"note":"The American Academy of Pediatrics adds: dress your baby in no more than one layer more than you're wearing.","carriedFrom":{"band":"0-3m","topic":"sleep","id":"X14"}},
  {"id":"X15","section":"temperature","safety":true,"text":"Check if your baby is too hot by feeling their chest or the back of their neck.","says":{"NHS":["nhs-sids"],"AAP":["aap-safe-sleep"],"SST":["sst-forebyg-vuggedoed-2023"],"CFA":["cfa-safe-sleep"]},"carriedFrom":{"band":"0-3m","topic":"sleep","id":"X15"}},
  {"id":"X16","section":"temperature","safety":true,"text":"Keep the room at a moderate temperature.","says":{"NHS":["nhs-sids"],"HSE":["hse-cot-death"],"CPS":["cps-safe-sleep"],"RCN":["rcn-safe-sleep"],"NL":["nji-baby-slapen"],"SST":["sst-forebyg-vuggedoed-2023"],"SPF":["spf-sommeil-bebe"],"NZFH":["nzfh-schlaf"]},"note":"Figures: 16 to 20 °C (NHS, Ireland's Health Service Executive), 16 to 18 °C (the Netherlands Youth Institute), 18 to 20 °C (the Danish Health Authority, Santé publique France), 18 °C (Germany's National Centre for Early Prevention); the Canadian Paediatric Society and Raising Children Network give none.","carriedFrom":{"band":"0-3m","topic":"sleep","id":"X16"}},
  {"id":"X17","section":"temperature","safety":true,"text":"No hot-water bottles or electric blankets, and keep the cot away from heaters and direct sun.","says":{"NHS":["nhs-sids"],"HSE":["hse-cot-death"],"RCN":["rcn-safe-sleep"],"NZFH":["nzfh-schlaf"]},"carriedFrom":{"band":"0-3m","topic":"sleep","id":"X17"}},
  {"id":"X18","section":"smoke","safety":true,"text":"Keep your baby smoke-free, in pregnancy and after birth; no one should smoke near your baby.","says":{"1177":["se-1177-plotslig-spadbarnsdod"],"NHS":["nhs-sids"],"HSE":["hse-cot-death"],"AAP":["aap-safe-sleep"],"CPS":["cps-safe-sleep"],"RCN":["rcn-safe-sleep"],"SST":["sst-forebyg-vuggedoed-2023"],"AEP":["aep-smsl"],"SPF":["spf-sommeil-bebe"],"HNZ":["healthnz-he1099"],"TWN":["hpa-child-health-handbook-2026"],"CFA":["cfa-safe-sleep"],"UNICEF":["unicef-baby-sleep"]},"note":"The American Academy of Pediatrics, the Canadian Paediatric Society, Raising Children Network, 1177 and Health New Zealand also name vaping or all nicotine.","carriedFrom":{"band":"0-3m","topic":"sleep","id":"X18"}},
  {"id":"X19","section":"smoke","safety":true,"text":"Breastfeeding lowers the risk of SIDS.","says":{"1177":["se-1177-plotslig-spadbarnsdod"],"NHS":["nhs-sids"],"HSE":["hse-cot-death"],"AAP":["aap-safe-sleep"],"CPS":["cps-safe-sleep"],"RCN":["rcn-safe-sleep"],"AEP":["aep-smsl"],"HNZ":["healthnz-he7012","healthnz-he1099"],"TWN":["hpa-child-health-handbook-2026"],"CFA":["cfa-safe-sleep"]},"note":"Children and Families Agency adds that not everyone can breastfeed. How and when to feed is under Feeding.","carriedFrom":{"band":"0-3m","topic":"sleep","id":"X19"}},
  {"id":"X20","section":"smoke","safety":true,"text":"Offering a dummy at sleep times may lower the risk of SIDS; if breastfeeding, wait until it is going well.","says":{"1177":["se-1177-plotslig-spadbarnsdod"],"NHS":["nhs-sids"],"HSE":["hse-cot-death"],"AAP":["aap-safe-sleep"],"TWN":["hpa-child-health-handbook-2026"]},"note":"When to start: once breastfeeding is going well (Ireland's Health Service Executive, the American Academy of Pediatrics), or after 1 month (Taiwan).","carriedFrom":{"band":"0-3m","topic":"sleep","id":"X20"}},
  {"id":"X21","section":"smoke","safety":true,"text":"Never hang a dummy on a cord or clip, or put necklaces, bibs or cords on or near a sleeping baby.","says":{"HSE":["hse-cot-death"],"AAP":["aap-safe-sleep"],"CPS":["cps-safe-sleep"],"RCN":["rcn-safe-sleep"],"TWN":["hpa-child-health-handbook-2026"],"CFA":["cfa-safe-sleep"]},"note":"Cords near the cot: Raising Children Network says keep a 30 cm clear space around the cot, with nothing your baby can reach, such as blind cords, mosquito nets and electrical cords. The Canadian Paediatric Society says that a playpen used for sleep when travelling should be away from blind or curtain cords and electrical cords.","carriedFrom":{"band":"0-3m","topic":"sleep","id":"X21"}},
  {"id":"X22","section":"bedshare","safety":true,"text":"Never fall asleep with your baby on a sofa or armchair.","says":{"NHS":["nhs-sids"],"HSE":["hse-cot-death"],"AAP":["aap-safe-sleep"],"CPS":["cps-safe-sleep"],"RCN":["rcn-safe-sleep"],"SST":["sst-sunde-boern-2019"],"TWN":["hpa-child-health-handbook-2026"]},"alsoIn":["feeding"],"note":"The American Academy of Pediatrics: the risk is up to 67 times higher when a baby sleeps with someone on a couch, soft armchair or cushion.","carriedFrom":{"band":"0-3m","topic":"sleep","id":"X22"}},
  { id: "X23", section: "bedshare", safety: true, text: "Your baby's own cot, in your room, is still the safest place to sleep at this age.",
    says: { NHS: ["nhs-sids"], HSE: ["hse-cot-death"], AAP: ["aap-safe-sleep"], CPS: ["cps-safe-sleep"], SST: ["sst-forebyg-vuggedoed-2023"], HNZ: ["healthnz-he7012", "healthnz-he1099"], TWN: T, CFA: T },
    detail: {
      NHS: "The safest place for your baby to sleep is in a separate cot or Moses basket, in the same room as you for at least the first 6 months.",
      HSE: "Your baby should sleep in a cot in the same room as you for at least the first 6 months. Bed sharing can be dangerous: it can increase your baby's risk of suffocation and cot death. Health Service Executive also says to avoid bed-sharing in the first 3 months, particularly if your baby was born prematurely or had a low birth weight.",
      AAP: "Avoid bed sharing under any circumstances; share a room, not a bed, for at least the first 6 months. American Academy of Pediatrics says the risk while bed sharing is 5 to 10 times higher when a baby is younger than 4 months.",
      CPS: "For the first 6 months, the safest place for your baby to sleep is on their back, in a crib, cradle or bassinet in your room. Bed sharing increases a baby's risk of SIDS and suffocation.",
      SST: "The safest place for a baby to sleep is in their own bed in the same room as their parents, especially in the first 6 months and preferably for the whole first year.",
      HNZ: "The safest place for all babies to sleep at night is in their own bed, bassinet, pēpi-pod or wahakura, close to parents or caregivers and in the same room.",
      TWN: "Babies should not sleep with other people; sharing a room with parents, but not a bed, is advised.",
      CFA: "Use a bed of your baby's own, in the same room as adults, and take care with sleeping beside your baby, where an adult's body can cover them or block their mouth or nose.",
    },
    note: "One body's view differs. Sweden's 1177 says that babies under three months sleep most safely in their own bed, that the risk of sudden infant death falls as a baby gets a little older, and that a baby who can turn over by themselves in their sleep, which many can at about 5 months, can sleep in your bed, placed level with your head. The Netherlands (NJi) isn't counted here: it says preferably not to share a bed until 4 months, and doesn't say whether to share after that; it adds that if you choose to, do it safely. NHS: for a baby born prematurely, follow safer sleep advice for a year from their due date. Whatever you decide, read the points beside this one: when never to share a bed, how to make sharing safer, and never a sofa or armchair.",
    carriedFrom: { band: "0-3m", topic: "sleep", id: "X23" } },
  {"id":"X24","section":"bedshare","safety":true,"text":"If you do share a bed, know how to make it safer (firm flat mattress, baby on their back, pillows and covers away).","says":{"NHS":["nhs-sids"],"AAP":["aap-safe-sleep"],"CPS":["cps-safe-sleep"],"RCN":["rcn-safe-sleep"],"NL":["nji-baby-slapen"],"SST":["sst-forebyg-vuggedoed-2023","sst-sunde-boern-2019"],"HNZ":["healthnz-he1099"]},"note":"Bodies add more conditions. NHS: no other babies, children or pets in the bed; make sure your baby can't fall out of bed or get trapped between the mattress and the wall; don't leave your baby alone in an adult bed. The Danish Health Authority: no older siblings or pets in the bed; don't let your baby sleep between their parents at night, but between one of you and the baby's own cot, with no gap to fall into; your baby needs as much free space as in their own cot. The Canadian Paediatric Society: an adult or an older child can roll over onto a baby. Health New Zealand: if bed sharing happens, your baby should be in their own safe sleep space in the bed. The same bodies say when not to share a bed at all: see the next point.","carriedFrom":{"band":"0-3m","topic":"sleep","id":"X24"}},
  {"id":"X25","section":"bedshare","safety":true,"text":"Don't share a bed if you or your partner smoke, have drunk alcohol, or taken drugs or medicine that makes you drowsy, or if the baby was premature or small at birth.","says":{"NHS":["nhs-sids"],"HSE":["hse-cot-death"],"AAP":["aap-safe-sleep"],"SST":["sst-sunde-boern-2019"],"HNZ":["healthnz-he1099"],"CFA":["cfa-safe-sleep"]},"note":"The Danish Health Authority, Health New Zealand and the American Academy of Pediatrics also name being very tired. Health New Zealand also names a baby who is unwell. Sweden's 1177 isn't counted here: it says that alcohol or sedatives raise the risk further, but in a section about babies under three months.","carriedFrom":{"band":"0-3m","topic":"sleep","id":"X25"}},
  {"id":"X26","section":"bedshare","safety":true,"text":"You can bring your baby into your bed to feed or comfort them, but put them back in their own cot before you sleep.","says":{"HSE":["hse-cot-death"],"AAP":["aap-safe-sleep"],"CPS":["cps-safe-sleep"]},"alsoIn":["feeding"],"note":"The American Academy of Pediatrics: if there is any chance you might fall asleep while your baby is in your bed, take away pillows, blankets and anything else that could cover your baby, and move your baby back to their own sleep space as soon as you wake. Falling asleep with your baby on a sofa or armchair is far more dangerous: see the point on sofas and armchairs.","carriedFrom":{"band":"0-3m","topic":"sleep","id":"X26"}},
  {"id":"X34","section":"bedshare","safety":true,"text":"Don't let your baby sleep on their tummy on you, unless you're awake.","says":{"SST":["sst-forebyg-vuggedoed-2023"],"TWN":["hpa-child-health-handbook-2026"]},"note":"The exception is the Danish Health Authority's: only if you are awake yourself can your baby sleep on their tummy on your chest. Taiwan gives no exception.","carriedFrom":{"band":"0-3m","topic":"sleep","id":"X34"}},
  {"id":"X27","section":"out","safety":true,"text":"Car seats, bouncers, swings and slings aren't for sleep: if your baby falls asleep in one, move them to a firm, flat surface on their back as soon as you can.","says":{"NHS":["nhs-sids"],"HSE":["hse-cot-death"],"AAP":["aap-safe-sleep"],"CPS":["cps-safe-sleep"],"RCN":["rcn-safe-sleep"]},"note":"Bodies differ on prams: NHS and the Danish Health Authority treat a pram as a place a baby can sleep (the Danish Health Authority: once your baby is gaining weight and thriving, and don't cover the pram's opening with a cloth, which traps heat); Raising Children Network, the American Academy of Pediatrics and the Canadian Paediatric Society list prams or strollers with the places that aren't for sleep. Swings are named by the American Academy of Pediatrics, the Canadian Paediatric Society and Raising Children Network. Ireland's Health Service Executive, the Canadian Paediatric Society and Raising Children Network give the reason: sleeping sitting up or on an incline can make it harder for a baby to breathe.","detail":{"NHS":"It's OK for your baby to fall asleep in a car seat while you are travelling, but take them out as soon as you get to where you're going. NHS speaks only of car seats.","HSE":"Never leave your baby unsupervised in a sitting device, such as a car seat, baby seat, baby carrier or sling.","AAP":"If your baby falls asleep in a car seat, stroller, swing, infant carrier or sling, move them to a firm sleep surface on their back as soon as possible.","CPS":"Names high chairs, baby swings, bouncers, strollers and car seats. If your baby falls asleep in a car seat or stroller, move them to a crib, cradle or bassinet when you arrive at your destination.","RCN":"Lists prams, slings, swings, bouncers and child car seats as unsafe sleep surfaces. On long drives, check your baby's breathing and take regular breaks."},"carriedFrom":{"band":"0-3m","topic":"sleep","id":"X27"}},
  {"id":"X28","section":"out","safety":true,"text":"In a sling or carrier, keep your baby upright, held close and tight, with their face visible and uncovered and their chin off their chest.","says":{"NHS":["nhs-sids"],"CPS":["cps-safe-sleep"]},"note":"Both bodies say to keep your baby's face visible. Upright, close, tight and chin off the chest are NHS's rules. NHS: it isn't safe to feed your baby while they are in a sling; take them out to feed. Ireland's Health Service Executive: never leave your baby unsupervised in a baby carrier or sling. If your baby falls asleep in a sling or carrier, the American Academy of Pediatrics and Raising Children Network say to move them to a firm, flat surface on their back: see the point above.","detail":{"NHS":"Tight enough to hug your baby close to your body; in view, so you can see your baby's face at all times; close enough to kiss their head; keep their chin off their chest; support their back so it is comfortably upright. Don't let the material cover your baby's head. It's not safe to feed your baby while they are in a sling.","CPS":"Always keep your baby's face visible, and make sure it isn't pressed into your body, your clothes or the carrier. Young or premature babies have poor neck control and are at higher risk of suffocating. Watch for overheating."},"carriedFrom":{"band":"0-3m","topic":"sleep","id":"X28"}},
  { id: "X29", section: "other", safety: true, text: "Stop swaddling once your baby shows signs of trying to roll, often at around 3 to 4 months; it can be earlier.",
    says: { AAP: ["aap-safe-sleep"], CPS: ["cps-safe-sleep"], RCN: ["rcn-safe-sleep"] },
    note: "Raising Children Network: your baby needs their arms free so they can push up to lift their head. Singapore's Health Promotion Board, quoting the American Academy of Pediatrics, puts it later: once your baby can flip or turn on their own. The American Academy of Pediatrics: don't use weighted swaddles.",
    carriedFrom: { band: "0-3m", topic: "sleep", id: "X29" } },
  {"id":"X30","section":"other","safety":true,"text":"Products claiming to prevent SIDS, and breathing monitors, don't prevent it.","says":{"HSE":["hse-cot-death"],"AAP":["aap-safe-sleep"],"RCN":["rcn-safe-sleep"]},"carriedFrom":{"band":"0-3m","topic":"sleep","id":"X30"}},
  {"id":"X32","section":"other","safety":true,"text":"Tell everyone who looks after your baby about safe sleep.","says":{"CPS":["cps-safe-sleep"],"RCN":["rcn-safe-sleep"],"AEP":["aep-smsl"]},"carriedFrom":{"band":"0-3m","topic":"sleep","id":"X32"}},
  {"id":"X33","section":"other","safety":true,"text":"Keep your baby's vaccinations up to date.","says":{"NHS":["nhs-sids"],"AAP":["aap-safe-sleep"],"HNZ":["healthnz-he7012"]},"note":"NHS: they protect against childhood illnesses that may increase the risk of SIDS. The American Academy of Pediatrics: they may help protect against SIDS. Health New Zealand: immunising your baby on time is one of the ways to help protect them from dying suddenly in their sleep. Ireland's Health Service Executive says only that cot death is not caused by vaccines.","carriedFrom":{"band":"0-3m","topic":"sleep","id":"X33"}},
  {"id":"X35","section":"other","safety":true,"text":"Don't give your baby medicine to make them sleep, except on a doctor's prescription.","says":{"SPF":["spf-sommeil-bebe"]},"carriedFrom":{"band":"0-3m","topic":"sleep","id":"X35"}},
  {"id":"X36","section":"other","safety":true,"text":"If you use white noise, keep it quiet, at least 30 cm from your baby and outside the cot, and only for short spells.","says":{"NL":["nji-baby-slapen"]},"note":"The Netherlands Youth Institute also says there's no clear evidence that white noise helps babies sleep.","carriedFrom":{"band":"0-3m","topic":"sleep","id":"X36"}},
];

// Sections are this topic's own groups, each filed under one theme of the age page (themes.ts).
export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Sleep", intro: "What bodies describe as usual at this age. If something worries you, or your baby seems unwell, see When to get help." },
  { id: "nightfeeds", theme: "feeding", title: "Night feeds" },
  { id: "settling", theme: "calming", title: "Settling to sleep" },
  { id: "daynight", theme: "daynight", title: "Day and night" },
  { id: "position", theme: "safesleep", title: "Sleeping position" },
  { id: "where", theme: "safesleep", title: "Where your baby sleeps" },
  { id: "bedding", theme: "safesleep", title: "Bedding" },
  { id: "temperature", theme: "safesleep", title: "Temperature" },
  { id: "smoke", theme: "safesleep", title: "Smoke, breastfeeding and dummies" },
  { id: "bedshare", theme: "safesleep", title: "Sofas and sharing a bed" },
  { id: "out", theme: "safesleep", title: "Out and about" },
  { id: "other", theme: "safesleep", title: "Other safe-sleep advice" },
  { id: "yourself", theme: "yourself", title: "Coping with broken nights" },
  { id: "help", theme: "help", title: "Sleep" },
];

/** This topic, for the age page (themes.ts, age-3-6m.ts). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "sleep", title: "Sleep", sections: SECTIONS, points: POINTS, bodies: BODIES, translated: TRANSLATED,
  BODY, bodiesOf, refsOf, labelFor, signposts: [],
};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "nji-baby-slapen", body: "NL", flag: "no date shown" },
  { ref: "aep-sueno-bebes", body: "AEP", flag: "no date on the page" },
  { ref: "aep-smsl", body: "AEP", flag: "safe-sleep page last reviewed in 2013, so older than 10 years" },
  { ref: "nzfh-schlaf", body: "NZFH", flag: "no date shown" },
  { ref: "hpb-baby-sleep", body: "HPB", flag: "no date shown" },
  { ref: "unicef-baby-sleep", body: "UNICEF", flag: "no date shown" },
  { ref: "cfa-safe-sleep", body: "CFA", flag: "no date shown" },
  { ref: "ucc-hola-bebe", body: "UY", flag: "no date shown; the PDF was made in October 2019" },
];

// References this module cites that references.json doesn't hold yet: none since the 3–6 months page was built
// (5 Dec 2026); the owner's copies and their SHA-256 are in references.json.
export const NEW_REFERENCES: { id: string; file: string }[] = [];
