// Feeding behaviour, 0–3 months: what public health and professional bodies advise parents about when and how to feed,
// for breast and bottle. Feeding behaviour only (owner, 5 Dec 2026): latch, milk supply, amounts, formula, weight,
// reflux, tongue-tie and vitamins are signposted, not restated. Taken from the working table in the scope doc (first
// pass 5 Dec 2026, from the owner's copies; independent check 5 Dec 2026, findings R1–R23, all accepted by the owner;
// see ../DECISIONS.md). As for sleep and play, a body counts only for advice it gives for an age band that starts at
// birth. Writing rules as for crying: one claim per point; never a claim no body makes; numbers only where a body
// states them, and then per body in "detail".
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "SST" | "AEP" | "SPF" | "NZFH" | "HPB" | "1177" | "HNZ" | "BR" | "TWN" | "UY"
  | "UNICEF";
export type Body = BodyOf<BodyCode>;

// The sleep and play bodies, using each body's own feeding pages. The Netherlands Youth Institute has no milk-feeding
// page for 0–3 months and Japan's agency none for parents, so neither is here; WHO's fact sheet is not a formal
// guideline, so WHO isn't either (check R2). Singapore's sleep page is listed for one point only: waking a sleepy
// newborn for feeds (independent misreading check, 5 Dec 2026, R3). UNICEF's page on burping is not counted: it shares
// runs of wording with NHS's burping pages, so the two count as one (feeding 3–6 months check, Q2; owner, 6 Dec 2026).
// The point on trapped wind (W7, NHS and UNICEF) then had one body and was removed; W8 keeps its id.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-bf-first-days", "nhs-bf-questions", "nhs-bottle-on-demand", "nhs-cluster-feeding", "nhs-burping-bf", "nhs-burping-bottle"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-newborn-bf-routine", "hse-feeding-first-days", "hse-give-bottle", "hse-winding"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-how-often-how-much", "aap-burping"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-breastfeeding"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-bf-how-often", "rcn-giving-bottle", "rcn-baby-cues", "rcn-wind"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-sunde-boern-2019"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-lactancia-demanda"] },
  { code: "SPF", name: "Santé publique France", country: "France", refs: ["spf-alimentation-0-4m", "spf-debuter-allaitement", "spf-sommeil-bebe"] },
  { code: "NZFH", name: "National Centre for Early Prevention", country: "Germany", refs: ["nzfh-flaschenfuetterung"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-breastfeeding", "hpb-baby-sleep"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-amning", "se-1177-flaskmatning", "se-1177-hicka"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012", "healthnz-starting-bf"] },
  { code: "BR", name: "Ministry of Health (Ministério da Saúde)", country: "Brazil", refs: ["br-caderneta-crianca-7ed"] },
  { code: "TWN", name: "Health Promotion Administration", country: "Taiwan", refs: ["hpa-child-health-handbook-2026"] },
  { code: "UY", name: "Uruguay Crece Contigo and the Ministry of Public Health", country: "Uruguay", refs: ["ucc-hola-bebe"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-how-often-feed"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["SST", "AEP", "SPF", "NZFH", "1177", "BR", "TWN", "UY"];

export type Section = "when" | "often" | "night" | "bottle" | "closeness" | "wind" | "safety";
export type Point = PointOf<BodyCode, Section>;

const T = true;
const NHS_BURP = ["nhs-burping-bf", "nhs-burping-bottle"];
// Singapore's breastfeeding page. Its sleep page is cited only by the point on waking a sleepy newborn (O5).
const HPB_BF = ["hpb-breastfeeding"];
// Santé publique France's feeding pages. Its sleep page is cited only by the point on a bottle in bed (X2).
const SPF_MILK = ["spf-alimentation-0-4m", "spf-debuter-allaitement"];

export const POINTS: Point[] = [
  // When to feed: hunger and fullness signs
  { id: "F1", section: "when", text: "Feed your baby whenever they show signs of hunger, rather than on a fixed schedule. This is called responsive or on-demand feeding, for breast and bottle.",
    says: { NHS: ["nhs-bf-first-days", "nhs-bottle-on-demand"], HSE: ["hse-newborn-bf-routine"], AAP: ["aap-how-often-how-much"], CPS: T, RCN: ["rcn-bf-how-often", "rcn-giving-bottle"], SST: T, AEP: T, SPF: SPF_MILK, NZFH: T, HPB: HPB_BF, "1177": ["se-1177-amning", "se-1177-flaskmatning"], HNZ: ["healthnz-he7012"], BR: T, TWN: T, UY: T, UNICEF: ["unicef-how-often-feed"] },
    note: "The American Academy of Pediatrics: babies born early or with some medical conditions may need scheduled feeds set by their paediatrician. UNICEF and the Spanish Paediatric Association: don't try to stretch out the time between feeds. Bodies pair feeding on demand with a number of feeds to expect in the first weeks, and several say a sleepy newborn may need waking for feeds: see How often. Germany's National Centre for Early Prevention says to feed on demand on its bottle-feeding page; its page on bonding says a planned day, with regular times for feeding, changing and sleep, gives a baby security." },
  { id: "F2", section: "when", text: "Watch for early hunger signs, such as rooting (turning the head with the mouth open), sucking on hands or fingers, mouth movements and restlessness.",
    says: { NHS: ["nhs-bf-first-days", "nhs-bottle-on-demand"], HSE: ["hse-feeding-first-days"], AAP: ["aap-how-often-how-much"], RCN: ["rcn-bf-how-often", "rcn-baby-cues"], SST: T, AEP: T, SPF: ["spf-alimentation-0-4m"], NZFH: T, HPB: HPB_BF, "1177": ["se-1177-flaskmatning"], HNZ: ["healthnz-starting-bf"], TWN: T },
    note: "Each body lists slightly different signs. 1177 shows them in stages: first stirring, opening the mouth and rooting, then hands to the mouth and small sounds, and crying last." },
  { id: "F3", section: "when", text: "Crying is a late sign of hunger: try to feed before your baby cries, as a crying baby is harder to feed.",
    says: { NHS: ["nhs-bf-first-days", "nhs-bottle-on-demand"], HSE: ["hse-feeding-first-days"], AAP: ["aap-how-often-how-much"], RCN: ["rcn-bf-how-often"], AEP: T, SPF: ["spf-alimentation-0-4m"], "1177": ["se-1177-flaskmatning"], HNZ: ["healthnz-starting-bf"], TWN: T, UY: T },
    note: "NHS (bottle feeding): if your baby is upset, a cuddle and some skin-to-skin contact before the feed may help." },
  { id: "F4", section: "when", text: "Not every cry or suck means hunger: your baby may want a cuddle, comfort or a nappy change.",
    says: { NHS: ["nhs-bottle-on-demand"], HSE: ["hse-feeding-first-days"], AAP: ["aap-how-often-how-much"], SST: T, AEP: T, "1177": ["se-1177-flaskmatning"], HNZ: ["healthnz-he7012"] },
    note: "The same bodies also say to feed your baby whenever they show hunger signs (see the first point). For breastfeeding, NHS says it's fine to feed whenever your baby is hungry or you just want a cuddle, and that you can't overfeed a breastfed baby; the Spanish Paediatric Association says that if a baby breastfeeds when not really hungry, that's fine. NHS's bottle-feeding page says that if your baby has been fed recently, hunger is unlikely to be the cause of crying. 1177 (bottle feeding): try not to use the bottle to comfort your baby; hold them instead and let them suck on your clean finger, a dummy or their thumb. Crying also has its own point on checking the basics, under Calming and settling." },
  { id: "F5", section: "when", text: "Watch for signs your baby is full, such as slower sucking, letting go of the nipple or teat, turning away or relaxing, and let them end the feed.",
    says: { NHS: ["nhs-bottle-on-demand", "nhs-cluster-feeding"], HSE: ["hse-give-bottle"], RCN: ["rcn-bf-how-often", "rcn-giving-bottle"], SST: T, AEP: T, SPF: ["spf-alimentation-0-4m"], NZFH: T, HPB: HPB_BF, "1177": ["se-1177-amning", "se-1177-flaskmatning"], HNZ: ["healthnz-he7012"], BR: T, TWN: T, UNICEF: ["unicef-how-often-feed"] },
    note: "A newborn who is very sleepy and feeds little is covered under How often (waking for feeds). How to tell if your baby is getting enough milk is on the bodies' own pages, linked at the end of this theme." },
  { id: "F6", section: "when", text: "Responding to your baby's hunger signs helps them feel safe and secure.",
    says: { HSE: ["hse-feeding-first-days"], RCN: ["rcn-baby-cues"], NZFH: T },
    note: "UNICEF, quoting researchers, adds that feeding by your baby's cues helps them learn to regulate how much they eat." },
  { id: "F7", section: "when", text: "Feeding gives comfort and closeness, not only milk.",
    says: { NHS: ["nhs-bf-first-days", "nhs-bf-questions"], HSE: ["hse-newborn-bf-routine"], "1177": ["se-1177-amning", "se-1177-flaskmatning"], BR: T, UY: T },
    note: "NHS: you can't overfeed a breastfed baby, or spoil them by feeding whenever they're hungry or need comfort. The Spanish Paediatric Association: if a baby breastfeeds when not really hungry, that's fine." },

  // How often
  { id: "O1", section: "often", text: "Newborns need to feed often.",
    says: { NHS: ["nhs-bf-first-days", "nhs-bf-questions"], HSE: ["hse-newborn-bf-routine", "hse-feeding-first-days"], AAP: ["aap-how-often-how-much"], CPS: T, RCN: ["rcn-bf-how-often", "rcn-giving-bottle"], SST: T, AEP: T, SPF: SPF_MILK, NZFH: T, HPB: HPB_BF, "1177": ["se-1177-amning"], HNZ: T, BR: T, TWN: T, UY: T, UNICEF: ["unicef-how-often-feed"] },
    detail: {
      NHS: "Breastfed: at least 8 to 12 feeds every 24 hours in the first few weeks; every 1 to 3 hours in the first few days.",
      HSE: "Breastfed: commonly 10 to 12 feeds in 24 hours in the early days, which may go down to 8.",
      AAP: "Breastfed: about every 2 hours, 10 to 12 feeds in 24 hours. Bottle-fed: every 2 to 3 hours, with 8 feeds in 24 hours as the usual minimum.",
      CPS: "Breastfed: 8 to 12 feeds in 24 hours in the first few weeks.",
      RCN: "Breastfed: many babies feed 8 to 12 times in 24 hours in the early weeks. Bottle-fed: newborns commonly have 6 to 8 feeds in 24 hours, but there's no set number.",
      SST: "Breastfed: at least 8 feeds a day in the first weeks, nights included. Bottle-fed: 6 to 8 feeds a day at first.",
      AEP: "Breastfed: 8 to 12 feeds a day in the first month, probably every 1½ to 3 hours.",
      SPF: "Breastfeeding page: 8 to 12 feeds in 24 hours on average. Its 0–4 months page: in the first days most babies ask to feed every 3 or 4 hours, sometimes more often.",
      HPB: "Breastfed: at least 8 feeds in 24 hours for the first 4 to 8 weeks, about every 2 to 3 hours.",
      HNZ: "About 8 to 12 feeds every 24 hours (web page).",
      BR: "Breastfed: 8 to 12 feeds a day at first.",
      UY: "Breastfed: at least 8 feeds a day; how often can be irregular.",
      UNICEF: "At least every 2 to 3 hours, day and night. Quoting researchers: 12 feeds a day at the start is not out of range, falling later to about 7.",
    },
    note: "NHS, Ireland's Health Service Executive, the American Academy of Pediatrics, the Danish Health Authority, Germany's National Centre for Early Prevention, 1177, Health New Zealand, Taiwan, Uruguay and UNICEF give the reason: a newborn's stomach is small. Santé publique France's two pages give different figures (see What each body says)." },
  { id: "O2", section: "often", text: "Some days or evenings your baby will want to feed much more often (cluster feeding). This is normal, often during a growth spurt.",
    says: { NHS: ["nhs-cluster-feeding"], HSE: ["hse-newborn-bf-routine", "hse-feeding-first-days"], CPS: T, RCN: ["rcn-bf-how-often"], SST: T, AEP: T, SPF: ["spf-debuter-allaitement"], HPB: HPB_BF, "1177": ["se-1177-amning"], HNZ: T, UNICEF: ["unicef-how-often-feed"] },
    note: "Growth spurts: Ireland's Health Service Executive at about 2 to 3 weeks; Singapore's Health Promotion Board at about 2 to 6 weeks and 3 months. NHS: cluster feeding usually happens in the first 3 to 4 months, by day or night; you can cluster feed formula, but take care not to overfeed. Evenings: Ireland's Health Service Executive, the Canadian Paediatric Society, the Danish Health Authority and the Spanish Paediatric Association. Health New Zealand, 1177, Singapore's Health Promotion Board and UNICEF add that frequent feeding doesn't mean you have too little milk; the Danish Health Authority cautions that a baby who wants to feed all the time can be a sign of a poor latch and too little milk." },
  { id: "O3", section: "often", text: "Feeds tend to space out as your baby grows, and a pattern often appears over the first weeks.",
    says: { NHS: ["nhs-bf-first-days", "nhs-bf-questions"], HSE: ["hse-newborn-bf-routine"], AAP: ["aap-how-often-how-much"], RCN: ["rcn-bf-how-often"], SST: T, AEP: T, SPF: ["spf-alimentation-0-4m"], "1177": ["se-1177-amning"], HNZ: ["healthnz-starting-bf"], BR: T, UNICEF: ["unicef-how-often-feed"] },
    note: "UNICEF: very few babies feed at regular intervals." },
  { id: "O4", section: "often", text: "When breastfeeding, let your baby feed for as long as they want: there's no need to time feeds.",
    says: { NHS: ["nhs-bf-first-days"], HSE: ["hse-newborn-bf-routine"], CPS: T, RCN: ["rcn-bf-how-often"], SST: T, AEP: T, SPF: ["spf-debuter-allaitement"], HPB: HPB_BF, "1177": ["se-1177-amning"], HNZ: ["healthnz-he7012"], BR: T, UY: T, UNICEF: ["unicef-how-often-feed"] },
    note: "Singapore's Health Promotion Board and Health New Zealand's web page give about 20 to 30 minutes on one breast as a guide (the Health Promotion Board also says to avoid looking at the clock); UNICEF calls a set 20 or 30 minutes misinformation. Health New Zealand is listed for its Well Child book, which says let your baby feed for as long as they want." },
  { id: "O5", section: "often", text: "In the first days and weeks, don't let a sleepy newborn go too long without a feed: some babies need waking for feeds.",
    says: { CPS: T, RCN: ["rcn-bf-how-often"], SST: T, AEP: T, HPB: ["hpb-baby-sleep"], "1177": ["se-1177-amning"], UY: T, UNICEF: ["unicef-how-often-feed"] },
    detail: {
      CPS: "In the first few days it's not uncommon for babies to need waking for a feed; if this goes on into the second week, talk to your doctor.",
      RCN: "Most healthy, thriving babies wake by themselves for feeds. A baby who is sleepy in the early weeks might need waking for breastfeeds until they wake more often by themselves.",
      SST: "Some babies may need waking to reach 8 breastfeeds in 24 hours. Once your baby has started to gain weight, there's no need to wake them at night.",
      AEP: "Newborns shouldn't go more than 3 hours without a feed, even at night. Healthy babies who are gaining weight well don't need waking at night.",
      HPB: "Feed your baby often until they regain the weight lost after birth or start to gain weight; you might have to wake them after they have slept for a 4-hour stretch. Once the weight is regained, you can stop waking them, unless your doctor has advised you to continue. From its sleep page.",
      "1177": "Most babies wake and show they're hungry, but some newborns are so tired that they need waking to breastfeed.",
      UY: "At least 8 feeds a day, without letting more than 4 hours pass.",
      UNICEF: "Make sure your newborn feeds at least every 2 to 3 hours. After the first few days or weeks, if weight gain is on track, it's usually fine not to wake them at night, but check with your baby's health provider.",
    },
    note: "How long is too long differs between bodies (see What each body says). The Canadian Paediatric Society, Raising Children Network and UNICEF say to check with a health professional. The American Academy of Pediatrics: if your baby is having trouble gaining weight, don't wait too long between feeds, even if it means waking them. Santé publique France's sleep page says to avoid waking a sleeping baby; it says this about not imposing a sleep schedule and doesn't mention feeds. The Spanish Paediatric Association's own pages differ: its breastfeeding page gives the 3 hours shown here, while its sleep page says parents shouldn't wake a baby to feed unless their paediatrician advises it. Why a newborn may be very sleepy: Raising Children Network names jaundice, an infection, or pain medicines used during the birth; the Danish Health Authority says jaundice can make a baby listless, so they must be woken for feeds; UNICEF names medicines given during the birth. If your newborn is unusually sleepy, hard to wake or not feeding, see the point on a very sleepy newborn at the end of this theme, and under When to get help." },

  // Night feeds and rest
  { id: "N1", section: "night", text: "Night feeds are normal and needed in the early months.",
    says: { NHS: ["nhs-bf-first-days", "nhs-bottle-on-demand"], HSE: ["hse-newborn-bf-routine", "hse-feeding-first-days"], RCN: ["rcn-bf-how-often"], SST: T, AEP: T, SPF: ["spf-debuter-allaitement"], HPB: HPB_BF, "1177": ["se-1177-amning"], HNZ: T, BR: T, TWN: T, UNICEF: ["unicef-how-often-feed"] },
    note: "When breastfeeding, night feeds help build your milk supply (NHS, Ireland's Health Service Executive, 1177). Raising Children Network: having your baby in your room at night helps you catch early hunger signs. Brazil: put the cot beside your bed to make night feeds easier. If you feed in your bed, or on a sofa or armchair, see the safe sleep points at the end of this theme." },
  { id: "N2", section: "night", text: "A bigger feed at bedtime is unlikely to help your baby sleep at night.",
    says: { HSE: ["hse-feeding-first-days"], SST: T },
    note: "Ireland's Health Service Executive: don't push larger bottle feeds at bedtime to try to make your baby sleep longer; it doesn't work, and can cause discomfort and overfeeding. The Danish Health Authority: a lot of milk at the last evening feed rarely helps, and can unsettle the tummy and disturb sleep. NHS speaks of the gap between feeds: a big feed doesn't mean your baby will go longer before the next one." },
  { id: "N3", section: "night", text: "Rest when you can, and let a partner or family take on other jobs, even at night, so the feeding parent can sleep.",
    says: { HSE: ["hse-newborn-bf-routine", "hse-feeding-first-days"], SST: T, SPF: ["spf-debuter-allaitement"], "1177": ["se-1177-amning"], HNZ: ["healthnz-he7012"], BR: T },
    note: "1177: a partner can take the baby straight after a night feed so the breastfeeding parent can sleep. Health New Zealand and 1177: sleep when your baby sleeps.", alsoIn: ["yourself"] },

  // Bottle feeding
  { id: "B1", section: "bottle", text: "Hold your baby close for bottle feeds.",
    says: { HSE: ["hse-give-bottle"], RCN: ["rcn-giving-bottle"], SST: T, NZFH: T, "1177": ["se-1177-flaskmatning", "se-1177-hicka"], UY: T },
    detail: { HSE: "Always hold your baby in your arms; for paced feeding, sit them upright in your lap.", RCN: "In a semi-upright or upright position.", NZFH: "In a slightly upright position, so you can look at each other.", UY: "Upright, half sitting, not lying down." } },
  { id: "B2", section: "bottle", text: "Tilt the bottle so the teat stays full of milk, to cut down swallowed air.",
    says: { HSE: ["hse-winding"], RCN: ["rcn-giving-bottle"], SST: T, NZFH: T, "1177": ["se-1177-flaskmatning"] },
    note: "For paced feeding, NHS and Ireland's Health Service Executive say keep the bottle nearly horizontal (see the next point)." },
  { id: "B3", section: "bottle", text: "Let your baby set the pace of a bottle feed, with pauses to rest.",
    says: { NHS: ["nhs-bottle-on-demand"], HSE: ["hse-give-bottle"], RCN: ["rcn-giving-bottle"], SST: T, "1177": ["se-1177-flaskmatning"], UY: T },
    detail: {
      NHS: "Paced feeding: touch the teat to your baby's top lip and let them draw it into their mouth; keep the bottle almost horizontal; watch for signs they need a break.",
      HSE: "Paced feeding: sit your baby upright and hold the bottle horizontal; when your baby pauses, tilt the bottle down or take the teat out.",
      SST: "Pause when your baby gets restless or lets go of the bottle.",
      "1177": "Hold the bottle still and let your baby decide the pace; take breaks if your baby needs them.",
      UY: "Respect your baby's own pace of drinking, with short pauses.",
    },
    note: "Raising Children Network suggests paced feeding mainly for babies who are usually breastfed, with help from a child and family health nurse or lactation consultant." },
  { id: "B4", section: "bottle", text: "Never force your baby to finish a bottle: following their signs helps avoid overfeeding.",
    says: { NHS: ["nhs-bottle-on-demand"], HSE: ["hse-give-bottle"], AAP: ["aap-how-often-how-much"], RCN: ["rcn-giving-bottle"], SST: T, NZFH: T, "1177": ["se-1177-flaskmatning"], UY: T },
    note: "The American Academy of Pediatrics: bottle-fed babies may overfeed more easily, so it's better to offer less. 1177: healthy babies can regulate how much they want from early on." },
  { id: "B5", section: "bottle", text: "Keep most bottle feeds to you, your partner and a few close carers.",
    says: { HSE: ["hse-give-bottle"], SST: T },
    note: "Germany's National Centre for Early Prevention puts it differently: all close carers, such as parents and grandparents, can bottle feed, and babies can form close bonds with more than one or two people. Uruguay's book goes further: it advises that the same person always feeds the baby." },

  // Closeness during feeds
  { id: "C1", section: "closeness", text: "Make feeds a time of closeness: hold your baby close, look at them, and talk or sing to them.",
    says: { HSE: ["hse-give-bottle"], RCN: ["rcn-giving-bottle"], SST: T, SPF: ["spf-alimentation-0-4m"], NZFH: T, "1177": ["se-1177-flaskmatning"], BR: T, UY: T },
    alsoIn: ["bonding"] },
  { id: "C2", section: "closeness", text: "Skin-to-skin contact during feeds, bottle feeds too, can help.",
    says: { HSE: ["hse-give-bottle"], SST: T, NZFH: T, "1177": ["se-1177-flaskmatning"] },
    note: "Stay awake while your baby lies on your chest: never fall asleep with your baby on a sofa or armchair (see the safe sleep points at the end of this theme)." },
  { id: "C3", section: "closeness", text: "Keep feeds calm: a quiet place, screens off, and no multitasking.",
    says: { HSE: ["hse-give-bottle"], SPF: ["spf-alimentation-0-4m"], NZFH: T },
    note: "1177: from about 3 months, babies are more easily distracted by activity and noise during feeds." },

  // Wind (burping)
  { id: "W1", section: "wind", text: "Burp (wind) your baby during or after a feed. How much burping babies need varies.",
    says: { NHS: NHS_BURP, HSE: ["hse-winding"], AAP: ["aap-burping"], RCN: ["rcn-wind", "rcn-giving-bottle"], SST: T, NZFH: T, "1177": ["se-1177-hicka"], BR: T },
    note: "Raising Children Network's wind page says babies usually don't need burping after a feed and often bring up wind themselves; its bottle-feeding page says take the bottle out part way through to see if your baby wants to burp. The American Academy of Pediatrics says burp often (bottle: after every 60 to 90 ml; breast: when switching sides), but some breastfed babies may not need it. Crying has a similar point under Calming and settling." },
  { id: "W2", section: "wind", text: "Try different positions: over your shoulder, sitting on your lap, or lying across your lap, rubbing or patting the back gently.",
    says: { NHS: NHS_BURP, HSE: ["hse-winding"], AAP: ["aap-burping"], RCN: ["rcn-wind"], SST: T, "1177": ["se-1177-hicka", "se-1177-flaskmatning"] },
    note: "NHS and Raising Children Network: support your baby's head and neck; NHS adds, don't put any pressure on the throat. Raising Children Network: avoid the face-down position if your baby brings up milk or vomits a lot. 1177: don't leave your baby alone while they lie on their tummy." },
  { id: "W3", section: "wind", text: "A few minutes of burping is usually enough.",
    says: { NHS: NHS_BURP, AAP: ["aap-burping"], RCN: ["rcn-wind"] },
    note: "The American Academy of Pediatrics and 1177: not every baby burps; if no burp comes after several minutes, carry on feeding and don't worry (the American Academy of Pediatrics)." },
  { id: "W4", section: "wind", text: "Bringing up a little milk while burping is normal.",
    says: { NHS: NHS_BURP, AAP: ["aap-burping"], RCN: ["rcn-wind"], NZFH: T, "1177": ["se-1177-hicka", "se-1177-flaskmatning"] },
    note: "Spitting up a lot, and reflux, are for your health visitor, nurse or doctor: see the bodies' own pages linked below. Babies who spit up a lot should still sleep on their backs: see Safe sleep, Sleeping position." },
  { id: "W5", section: "wind", text: "Keep your baby upright for a while after a feed.",
    says: { HSE: ["hse-winding"], AAP: ["aap-burping"], "1177": ["se-1177-flaskmatning"] },
    note: "The American Academy of Pediatrics: for 10 to 15 minutes. 1177 says this to help with wind in the first months. For sleep, still lay your baby on their back." },
  { id: "W6", section: "wind", text: "Try to feed before your baby is very hungry, and pause if they get upset: gulping and crying mean more swallowed air.",
    says: { HSE: ["hse-winding"], AAP: ["aap-burping"] },
    note: "1177 differs by how you feed: when breastfeeding, let your baby keep feeding even if they seem uneasy, as this can help them pass wind; when bottle feeding, take a break if your baby seems unhappy and think about why (the milk coming too fast or too slowly, being full, or needing to burp)." },
  { id: "W8", section: "wind", text: "Hiccups are common and harmless; a pause, a burp or a little feed can help.",
    says: { AAP: ["aap-burping"], "1177": ["se-1177-hicka"] } },

  // Safety when feeding
  { id: "X1", section: "safety", safety: true, text: "Never prop a bottle or leave your baby to feed alone: they could choke.",
    says: { HSE: ["hse-give-bottle"], RCN: ["rcn-giving-bottle"], NZFH: T, "1177": ["se-1177-flaskmatning"], UY: T },
    alsoIn: ["safety"] },
  { id: "X2", section: "safety", safety: true, text: "Don't put your baby to bed with a bottle.",
    says: { RCN: ["rcn-giving-bottle"], SPF: ["spf-sommeil-bebe"] },
    detail: { SPF: "It can get your baby used to needing food to fall asleep, and it raises the risk of tooth decay." },
    note: "Taiwan says the same for babies of 6 to 12 months, which isn't counted here.", alsoIn: ["safety"] },
];

export const SECTIONS: { id: Section; theme: "feeding"; title: string; intro?: string }[] = [
  { id: "when", theme: "feeding", title: "When to feed: hunger and fullness signs",
    intro: "How and when to feed, for breast and bottle. Latch, milk supply, amounts and formula are for your midwife, health visitor or nurse: see the bodies' own pages linked at the end of this theme." },
  { id: "often", theme: "feeding", title: "How often" },
  { id: "night", theme: "feeding", title: "Night feeds and rest" },
  { id: "bottle", theme: "feeding", title: "Bottle feeding" },
  { id: "closeness", theme: "feeding", title: "Closeness during feeds" },
  { id: "wind", theme: "feeding", title: "Wind (burping)" },
  { id: "safety", theme: "feeding", title: "Safety when feeding" },
];

// Signposts: each body's own feeding pages, for latch, supply, amounts, formula and the rest (not restated here).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [
  { section: "safety", kind: "feeding", says: {
    NHS: ["nhs-bf-first-days"], HSE: ["hse-feeding-first-days"], AAP: ["aap-how-often-how-much"], CPS: T, RCN: ["rcn-giving-bottle"], SST: T, AEP: T,
    SPF: ["spf-alimentation-0-4m"], NZFH: T, HPB: HPB_BF, "1177": ["se-1177-amning"], HNZ: ["healthnz-starting-bf"], BR: T, TWN: T, UY: T, UNICEF: ["unicef-how-often-feed"] } },
];

/** This topic, for the age page (themes.ts, age-0-3m.ts). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "feeding", title: "Feeding", sections: SECTIONS, points: POINTS, bodies: BODIES, translated: TRANSLATED,
  BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aep-lactancia-demanda", body: "AEP", flag: "no date shown" },
  { ref: "nzfh-flaschenfuetterung", body: "NZFH", flag: "no date shown" },
  { ref: "ucc-hola-bebe", body: "UY", flag: "no date shown; the PDF was made in October 2019" },
];
