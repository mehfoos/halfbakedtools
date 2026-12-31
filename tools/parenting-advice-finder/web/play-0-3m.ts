// Play, bonding and development, 0–3 months: what public health and professional bodies advise parents.
// Taken from the working table in the scope doc (first pass 5 Dec 2026, from the owner's copies; independent check
// 5 Dec 2026, findings R1–R38), with the check's recommendations applied (see ../DECISIONS.md). As for sleep, a body
// counts only for advice it gives for an age band that starts at birth: advice for 1–6 months, 6 weeks to 6 months or
// 2–4 months does not count. Milestones and warning signs are signposts only. Writing rules as for crying: one claim
// per point; never a claim no body makes; numbers only where a body states them, and then per body in "detail".
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "NL" | "SST" | "AEP" | "SPF" | "NZFH" | "HPB" | "1177" | "HNZ" | "BR" | "TWN" | "UY"
  | "UNICEF" | "WHO";
export type Body = BodyOf<BodyCode>;

// The same bodies as for sleep, using each body's own play and development pages. Japan's agency has no page on this
// topic. HNZ is Health New Zealand's Well Child book and the 2017 Ministry of Health poster, counted once.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-baby-moves", "nhs-keep-active"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-play-0-6m", "hse-tummy-time", "hse-attachment-bonding"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-how-active", "aap-tummy-to-play"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-playtime", "cps-read-speak-sing", "cps-physical-activity", "cps-attachment"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-play-newborns", "rcn-movement-play"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-baby-spel", "nji-baby-hechting", "nji-baby-taal"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-sunde-boern-2019"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-juego-juguetes", "aep-ejercicios"] },
  { code: "SPF", name: "Santé publique France", country: "France", refs: ["spf-moments-connexion", "spf-lien-attachement", "spf-activites", "spf-activite-physique", "spf-langage", "spf-ecrans", "spf-exploration", "spf-etapes"] },
  { code: "NZFH", name: "National Centre for Early Prevention", country: "Germany", refs: ["nzfh-spiele", "nzfh-kommunizieren", "nzfh-bindung", "nzfh-medien"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-help-develop", "hpb-screen-use"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-utveckling-0-6m"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora), with the Ministry of Health poster", country: "New Zealand", refs: ["healthnz-he7012", "nzmoh-slmmsw-0-3m"] },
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

export const POINTS: Point[] = [
  // Closeness and bonding
  { id: "B1", section: "bonding", text: "Respond warmly and soon when your baby reaches out to you, with looks, sounds or crying. This builds a secure bond.",
    says: { CPS: ["cps-read-speak-sing"], NL: ["nji-baby-hechting"], SST: T, SPF: ["spf-lien-attachement"], NZFH: ["nzfh-kommunizieren", "nzfh-bindung"], HNZ: ["healthnz-he7012"], BR: T, UNICEF: ["unicef-attachment", "unicef-science-of-play"] },
    note: "The Canadian Paediatric Society calls this \"serve and return\". The Netherlands Youth Institute adds that responding sensitively doesn't always mean stepping in at once: sometimes waiting and watching, while staying available, is the sensitive response." },
  { id: "B2", section: "bonding", text: "You can't spoil a baby by holding or comforting them.",
    says: { HSE: ["hse-attachment-bonding"], CPS: ["cps-attachment"], SPF: ["spf-lien-attachement"], BR: T, UY: T, UNICEF: ["unicef-attachment"] } },
  { id: "B3", section: "bonding", text: "Give your baby lots of cuddles, holding and gentle touch.",
    says: { HSE: ["hse-play-0-6m"], AAP: ["aap-how-active"], CPS: ["cps-attachment"], RCN: ["rcn-play-newborns"], NL: ["nji-baby-spel", "nji-baby-hechting"], SST: T, SPF: ["spf-moments-connexion"], NZFH: ["nzfh-kommunizieren", "nzfh-bindung"], "1177": T, HNZ: ["healthnz-he7012"], BR: T, UY: T, UNICEF: ["unicef-attachment", "unicef-baby-tips"] } },
  { id: "B4", section: "bonding", text: "Skin-to-skin contact helps you and your baby bond.",
    says: { SST: T, SPF: ["spf-moments-connexion"], HNZ: ["healthnz-he7012"], BR: T, UNICEF: ["unicef-attachment", "unicef-baby-tips"] },
    note: "Stay awake while your baby lies on your chest: never fall asleep with your baby on a sofa or armchair (see Safe sleep)." },
  { id: "B5", section: "bonding", text: "Follow your baby's cues: play when they are alert, and give them a break when they look away, turn their head, yawn or fuss.",
    says: { CPS: ["cps-read-speak-sing"], RCN: ["rcn-play-newborns"], SPF: ["spf-activites"], NZFH: ["nzfh-spiele", "nzfh-kommunizieren", "nzfh-bindung"], "1177": T },
    note: "Germany's National Centre for Early Prevention adds: play when your baby has slept and fed. Santé publique France: avoid very exciting activities in the evening." },
  { id: "B6", section: "bonding", text: "Follow your baby's lead and what interests them.",
    says: { NL: ["nji-baby-spel", "nji-baby-hechting"], SPF: ["spf-moments-connexion"], UNICEF: ["unicef-science-of-play"] } },
  { id: "B7", section: "bonding", text: "Give your baby your full attention when you are together. Your own phone or screen takes it away.",
    says: { SST: T, SPF: ["spf-moments-connexion", "spf-lien-attachement"], NZFH: ["nzfh-kommunizieren", "nzfh-medien"], "1177": T, UNICEF: ["unicef-attachment"] },
    note: "Phones and screens are named by Germany's National Centre for Early Prevention, Santé publique France and 1177.", alsoIn: ["screens"] },
  { id: "B8", section: "bonding", text: "You don't need to entertain your baby all the time. A short spell of safe play on their own, with you nearby, is fine.",
    says: { NL: ["nji-baby-spel", "nji-baby-hechting"], SPF: ["spf-activites"] } },
  { id: "B9", section: "bonding", text: "There is no perfect parent. Don't be too hard on yourself.",
    says: { SPF: ["spf-moments-connexion", "spf-lien-attachement"], UNICEF: ["unicef-attachment"] }, alsoIn: ["yourself"] },
  { id: "B10", section: "bonding", text: "If bonding feels hard, or caring for your baby leaves you sad or angry, talk to someone about it, such as a health professional.",
    says: { CPS: ["cps-attachment"], SST: T, SPF: ["spf-lien-attachement"], NZFH: ["nzfh-bindung"], HNZ: ["healthnz-he7012"], UNICEF: ["unicef-attachment"] },
    note: "The Danish Health Authority and Health New Zealand add that some parents take a while to bond, especially after a hard birth. The Danish Health Authority and UNICEF say it can be a sign of postnatal depression. Health New Zealand puts it as: if you often feel sad, anxious and unable to cope, talk to someone you trust.",
    alsoIn: ["yourself", "help"] },
  { id: "B11", section: "bonding", text: "Calm yourself first. Things go better when the adult stays calm.",
    says: { SPF: ["spf-lien-attachement"], UY: T }, alsoIn: ["yourself"] },

  // Talking, singing and reading
  { id: "T1", section: "talking", text: "Talk to your baby from birth, for example about what you are doing.",
    says: { NHS: ["nhs-baby-moves"], HSE: ["hse-play-0-6m"], AAP: ["aap-how-active"], CPS: ["cps-read-speak-sing"], RCN: ["rcn-play-newborns"], NL: ["nji-baby-spel", "nji-baby-hechting", "nji-baby-taal"], SST: T, SPF: ["spf-langage", "spf-moments-connexion"], NZFH: ["nzfh-kommunizieren", "nzfh-bindung"], "1177": T, HNZ: ["healthnz-he7012"], BR: T, TWN: T, UY: T, UNICEF: ["unicef-attachment", "unicef-baby-tips"] } },
  { id: "T2", section: "talking", text: "Answer your baby's sounds and take turns, like a conversation.",
    says: { CPS: ["cps-read-speak-sing"], RCN: ["rcn-play-newborns"], NL: ["nji-baby-taal"], SPF: ["spf-moments-connexion"], UY: T, UNICEF: ["unicef-attachment"] } },
  { id: "T3", section: "talking", text: "Get close and face to face: newborns see best close up, and they love faces.",
    says: { HSE: ["hse-play-0-6m", "hse-tummy-time"], AAP: ["aap-how-active"], CPS: ["cps-playtime", "cps-read-speak-sing"], RCN: ["rcn-play-newborns"], SST: T, SPF: ["spf-langage"], NZFH: ["nzfh-spiele", "nzfh-kommunizieren"], HPB: ["hpb-help-develop"], "1177": T, BR: T, UY: T },
    detail: { "1177": "Sees best at about 20 cm.", BR: "Sees and hears at about 20 cm.", RCN: "Can see only about 20 to 30 cm.", HPB: "Can't focus further than 25 cm.", UY: "Sees at about 30 cm at first." } },
  { id: "T4", section: "talking", text: "Make eye contact, smile and pull faces, and give your baby time to copy you.",
    says: { RCN: ["rcn-play-newborns", "rcn-movement-play"], NL: ["nji-baby-spel", "nji-baby-taal"], SST: T, SPF: ["spf-moments-connexion"], NZFH: ["nzfh-kommunizieren"], "1177": T, BR: T, TWN: T, UNICEF: ["unicef-baby-tips"] } },
  { id: "T5", section: "talking", text: "Sing songs, lullabies and rhymes to your baby.",
    says: { NHS: ["nhs-baby-moves"], HSE: ["hse-play-0-6m"], AAP: ["aap-how-active"], CPS: ["cps-playtime", "cps-read-speak-sing"], RCN: ["rcn-play-newborns"], NL: ["nji-baby-spel", "nji-baby-hechting", "nji-baby-taal"], SST: T, SPF: ["spf-moments-connexion", "spf-activites", "spf-langage"], NZFH: ["nzfh-bindung"], HPB: ["hpb-help-develop"], "1177": T, HNZ: ["healthnz-he7012"], BR: T, UY: T, UNICEF: ["unicef-attachment"] },
    note: "The Danish Health Authority and the Netherlands Youth Institute suggest repeating the same songs." },
  { id: "T6", section: "talking", text: "Play touch rhymes and tickle games, such as counting fingers and toes.",
    says: { NHS: ["nhs-baby-moves"], CPS: ["cps-read-speak-sing"], RCN: ["rcn-play-newborns"], NL: ["nji-baby-spel"], SST: T, SPF: ["spf-activite-physique"] } },
  { id: "T7", section: "talking", text: "Share books and pictures with your baby from early on.",
    says: { NHS: ["nhs-baby-moves"], AAP: ["aap-how-active"], CPS: ["cps-playtime", "cps-read-speak-sing"], RCN: ["rcn-play-newborns"], NL: ["nji-baby-taal"], SPF: ["spf-activites", "spf-langage"], BR: T, UY: T, WHO: T },
    detail: { BR: "At least 10 minutes a day.", WHO: "Reading and storytelling with a caregiver when the baby is sitting still.", RCN: "Hold the book close." } },
  { id: "T8", section: "talking", text: "Talk and sing in the language or languages that come most easily to you.",
    says: { CPS: ["cps-read-speak-sing"], RCN: ["rcn-play-newborns"] },
    note: "Raising Children Network mentions songs and rhymes from your own culture and language, not talking." },
  { id: "T9", section: "talking", text: "Play music, and dance gently with your baby in your arms.",
    says: { NHS: ["nhs-baby-moves"], HSE: ["hse-play-0-6m"], AAP: ["aap-how-active"], SPF: ["spf-activites"], "1177": T, UY: T },
    note: "1177 and Uruguay mention music only, not dancing. 1177's tip for 0–2 months is a music box hung where your baby often is, such as by the changing table." },
  { id: "T10", section: "talking", text: "Talk to your baby in a soft, sing-song voice.",
    says: { NZFH: ["nzfh-kommunizieren"], BR: T, UNICEF: ["unicef-baby-tips"] },
    note: "Germany's National Centre for Early Prevention adds: stress your words and stretch out the syllables." },

  // Play and toys
  { id: "Y1", section: "play", text: "You are your baby's best toy. No expensive toys are needed.",
    says: { NHS: ["nhs-baby-moves"], HSE: ["hse-play-0-6m"], CPS: ["cps-playtime"], RCN: ["rcn-play-newborns"], NL: ["nji-baby-spel"], SST: T, SPF: ["spf-activites", "spf-exploration"], NZFH: ["nzfh-spiele"], UY: T, UNICEF: ["unicef-science-of-play"] } },
  { id: "Y2", section: "play", text: "Everyday care, such as nappy changes, baths, feeds and taking your baby out for a walk, is a time to play and connect.",
    says: { CPS: ["cps-read-speak-sing"], RCN: ["rcn-play-newborns"], NL: ["nji-baby-hechting"], SST: T, SPF: ["spf-moments-connexion", "spf-activites"], NZFH: ["nzfh-bindung"], "1177": T, BR: T, UY: T } },
  { id: "Y3", section: "play", text: "Hold colourful things close to your baby and move them slowly for your baby to follow.",
    says: { HSE: ["hse-play-0-6m"], AEP: ["aep-ejercicios"], HPB: ["hpb-help-develop"], BR: T, UY: T, UNICEF: ["unicef-baby-tips"] },
    note: "Uruguay: show one thing at a time." },
  { id: "Y4", section: "play", text: "Give your baby things to grasp, such as a rattle or your finger.",
    says: { NHS: ["nhs-baby-moves"], HSE: ["hse-play-0-6m"], CPS: ["cps-playtime"], RCN: ["rcn-movement-play"], SST: T, AEP: ["aep-ejercicios"], SPF: ["spf-activite-physique"], HNZ: ["nzmoh-slmmsw-0-3m"], UY: T } },
  { id: "Y5", section: "play", text: "Hang toys over a play mat or pram for your baby to look at and reach for.",
    says: { HSE: ["hse-play-0-6m"], RCN: ["rcn-movement-play"], HPB: ["hpb-help-develop"] },
    note: "Raising Children Network: make sure your baby can't get tangled in strings." },
  { id: "Y6", section: "play", text: "A mobile above the cot gives your baby something to watch. Make sure it is properly attached.",
    says: { SPF: ["spf-activite-physique"], HPB: ["hpb-help-develop"], "1177": T },
    note: "Ireland's Health Service Executive suggests a mobile above your baby, but not above the cot or bed, because it can disrupt sleep." },
  { id: "Y7", section: "play", text: "Let your baby look in an unbreakable mirror.",
    says: { HSE: ["hse-play-0-6m"], CPS: ["cps-playtime"], SST: T, "1177": T } },
  { id: "Y8", section: "play", text: "Play simple games like peekaboo.",
    says: { NHS: ["nhs-baby-moves"], CPS: ["cps-playtime"], RCN: ["rcn-play-newborns"], NL: ["nji-baby-spel"] } },
  { id: "Y9", section: "play", text: "Choose safe toys: no small or loose parts, clean, and right for your baby's age.", safety: true,
    says: { HSE: ["hse-play-0-6m"], CPS: ["cps-playtime"], AEP: ["aep-juego-juguetes"], SPF: ["spf-activites"] },
    alsoIn: ["safety"] },
  { id: "Y10", section: "play", text: "Take your baby outdoors, for example for a walk in the pram or a baby carrier.",
    says: { NHS: ["nhs-keep-active"], AAP: ["aap-how-active"], CPS: ["cps-physical-activity"], RCN: ["rcn-play-newborns"], SPF: ["spf-activites", "spf-exploration"], UY: T },
    detail: {
      NHS: "Playing outdoors helps your baby learn about their surroundings. No age given.",
      AAP: "At any age: taking walks outside in a stroller or using an infant carrier can show your baby new things.",
      CPS: "For babies in general: be active several times during the day, doing things like rolling, crawling and going outdoors.",
      RCN: "Give your baby different things to look at: outside, inside, different people or different rooms.",
      SPF: "From birth you can talk to your baby, massage them and take them out for a walk. Play and activities outdoors are very good for development and learning, especially in nature; in town you can take your baby to the park.",
      UY: "Lists the time you spend playing and going out for walks away from home among the things that help a child develop. No age given.",
    },
    note: "Only the American Academy of Pediatrics names the pram (stroller) and carrier. Santé publique France adds: in warm weather protect your baby from the sun, even for an hour at the park. For slings and carriers, and a baby who falls asleep while out, see Safe sleep, Out and about." },
  { id: "Y11", section: "play", text: "Give your baby a gentle massage.",
    says: { SPF: ["spf-activites"], "1177": T } },
  { id: "Y12", section: "play", text: "Gently move your baby's arms and legs, for example 'cycling' the legs.",
    says: { SST: T, AEP: ["aep-ejercicios"] },
    note: "The Spanish Paediatric Association's page passes on a Ministry of Health video." },

  // Tummy time and moving
  { id: "M1", section: "moving", text: "Give your baby tummy time every day from birth, only while they are awake and you are watching.",
    says: { NHS: ["nhs-baby-moves", "nhs-keep-active"], HSE: ["hse-tummy-time", "hse-play-0-6m"], AAP: ["aap-how-active", "aap-tummy-to-play"], CPS: ["cps-playtime", "cps-physical-activity"], RCN: ["rcn-play-newborns", "rcn-movement-play"], SST: T, AEP: ["aep-ejercicios"], SPF: ["spf-activite-physique"], HPB: ["hpb-help-develop"], "1177": T, HNZ: ["nzmoh-slmmsw-0-3m", "healthnz-he7012"], BR: T, UY: T, UNICEF: ["unicef-baby-tips"], WHO: T },
    note: "Not every body states both conditions. The Canadian Paediatric Society and 1177 say only while your baby is awake; Singapore's Health Promotion Board says only when you are around; UNICEF, New Zealand's Ministry of Health poster and Brazil's handbook (for 0 to 2 months) suggest tummy time without stating either. The Spanish Paediatric Association's page passes on a Ministry of Health video." },
  { id: "M2", section: "moving", text: "Start with short spells of tummy time and build up.",
    says: { NHS: ["nhs-baby-moves", "nhs-keep-active"], HSE: ["hse-tummy-time"], AAP: ["aap-tummy-to-play"], RCN: ["rcn-movement-play"], UY: T },
    detail: { RCN: "Start with 1 to 2 minutes.", HSE: "Begin with 2 to 3 minutes at a time.", AAP: "3 to 5 minutes, 2 to 3 times a day.", NHS: "Little and often is best to begin with.", UY: "A few minutes." } },
  { id: "M3", section: "moving", text: "Build up to a daily amount of tummy time. The amounts differ between bodies.",
    says: { HSE: ["hse-tummy-time"], AAP: ["aap-tummy-to-play"], RCN: ["rcn-movement-play"], SPF: ["spf-activite-physique"], WHO: T },
    detail: { WHO: "At least 30 minutes spread through the day, for babies not yet moving about.", HSE: "At least 30 minutes spread through the day in the first 3 months.", SPF: "Spread through the day to reach 30 minutes, for example 3 times 10 minutes.", AAP: "15 to 30 minutes a day by 7 weeks.", RCN: "Build up to 10 to 15 minutes a day." } },
  { id: "M4", section: "moving", text: "Tummy time on your chest or lap counts too, but only when you are wide awake.",
    says: { NHS: ["nhs-baby-moves", "nhs-keep-active"], HSE: ["hse-tummy-time"], AAP: ["aap-how-active", "aap-tummy-to-play"], RCN: ["rcn-play-newborns", "rcn-movement-play"] },
    note: "NHS and the American Academy of Pediatrics say this only when you are awake too." },
  { id: "M5", section: "moving", text: "Do tummy time on the floor, on a mat or blanket.",
    says: { NHS: ["nhs-baby-moves"], HSE: ["hse-tummy-time"], AAP: ["aap-tummy-to-play"], RCN: ["rcn-play-newborns", "rcn-movement-play"], SST: T, SPF: ["spf-activite-physique"], HPB: ["hpb-help-develop"], "1177": T },
    note: "Ireland's Health Service Executive, Raising Children Network and the Danish Health Authority say a firm surface. The Danish Health Authority also names the changing table, if you are beside your baby." },
  { id: "M6", section: "moving", text: "During tummy time, get in front of your baby with your face, a toy or a mirror. If your baby gets upset, try your chest instead, or try again later.",
    says: { NHS: ["nhs-baby-moves"], HSE: ["hse-tummy-time", "hse-play-0-6m"], AAP: ["aap-tummy-to-play"], RCN: ["rcn-play-newborns", "rcn-movement-play"], SST: T, AEP: ["aep-ejercicios"], HPB: ["hpb-help-develop"], "1177": T, BR: T, UY: T, UNICEF: ["unicef-baby-tips"] },
    note: "NHS: it is very normal for babies not to enjoy tummy time at first." },
  { id: "M7", section: "moving", text: "Never let your baby sleep on their tummy: back to sleep, tummy to play.", safety: true,
    says: { HSE: ["hse-tummy-time"], AAP: ["aap-tummy-to-play"], RCN: ["rcn-play-newborns", "rcn-movement-play"], HPB: ["hpb-help-develop"] },
    alsoIn: ["safesleep"] },
  { id: "M8", section: "moving", text: "Give your baby time on their back on the floor to kick and move freely.",
    says: { NHS: ["nhs-baby-moves", "nhs-keep-active"], HSE: ["hse-play-0-6m"], AAP: ["aap-tummy-to-play"], CPS: ["cps-playtime", "cps-physical-activity"], RCN: ["rcn-movement-play"], HPB: ["hpb-help-develop"], "1177": T, UY: T, WHO: T },
    note: "Ireland's Health Service Executive and Uruguay suggest sometimes leaving the nappy off. WHO: interactive play on the floor." },
  { id: "M9", section: "moving", text: "Limit the time your baby spends strapped into seats, bouncers and prams.",
    says: { NHS: ["nhs-keep-active"], AAP: ["aap-tummy-to-play"], CPS: ["cps-playtime", "cps-physical-activity"], SPF: ["spf-activite-physique"], HNZ: ["nzmoh-slmmsw-0-3m"], WHO: T },
    detail: { WHO: "No more than 1 hour at a time, including prams, high chairs and being strapped on a caregiver's back.", SPF: "No more than 1 hour at a time, including a pram, buggy, bouncer or baby carrier.", CPS: "Minimise sitting for more than 1 hour at a time.", NHS: "Walkers, bouncers and seats for no more than 20 minutes at a time." },
    note: "WHO and Santé publique France count baby carriers in this time." },
  { id: "M10", section: "moving", text: "Change your baby's position, and play and talk from both sides, to help prevent a flat head.",
    says: { AAP: ["aap-tummy-to-play"], SST: T, "1177": T, HNZ: ["healthnz-he7012"] } },
  { id: "M11", section: "moving", text: "Support your baby's head and neck when you lift them.", safety: true,
    says: { RCN: ["rcn-movement-play"], TWN: T, UY: T },
    alsoIn: ["safety"] },

  // Screens
  { id: "S1", section: "screens", text: "No screens for babies: no TV, phones or tablets.",
    says: { NHS: ["nhs-baby-moves"], AAP: ["aap-how-active"], CPS: ["cps-read-speak-sing", "cps-physical-activity"], AEP: ["aep-juego-juguetes"], SPF: ["spf-ecrans", "spf-moments-connexion"], NZFH: ["nzfh-medien"], HPB: ["hpb-screen-use"], "1177": T, HNZ: ["nzmoh-slmmsw-0-3m"], BR: T, TWN: T, UY: T, WHO: T },
    detail: { HPB: "Under 18 months.", NHS: "Under 2; if you do use screens, use them together with your baby.", CPS: "Under 2.", AEP: "From 0 to 2 years.", "1177": "Under 2 (the Public Health Agency's guidelines).", BR: "Under 2.", TWN: "Under 2.", NZFH: "Under 3.", SPF: "Under 3." },
    note: "Video calls: the American Academy of Pediatrics allows video chatting with family, and Germany's National Centre for Early Prevention video calls with grandparents with a parent there; Singapore's Health Promotion Board makes an exception for interactive video chatting; Santé publique France says short video calls are fine after 18 months." },
  { id: "S3", section: "screens", text: "Avoid background TV and loud sound around your baby.",
    says: { SPF: ["spf-ecrans"], HPB: ["hpb-screen-use"], "1177": T, UY: T },
    note: "Santé publique France: no screen on in the room where your baby sleeps." },
  { id: "S4", section: "screens", text: "Don't use a screen to keep your baby busy or calm.",
    says: { SPF: ["spf-ecrans"], NZFH: ["nzfh-medien"] },
    note: "Santé publique France suggests putting your baby somewhere safe near you, or keeping them beside you, when you need a moment." },

  // Development
  { id: "N1", section: "normal", text: "Every baby develops at their own pace.",
    says: { NL: ["nji-baby-taal"], SPF: ["spf-etapes"], NZFH: ["nzfh-kommunizieren"], "1177": T, UY: T },
    note: "The Danish Health Authority says this of the first smile: most babies smile on purpose at about 5 to 6 weeks, some earlier, some later. If you're worried about how your baby is developing, moving or hearing, talk to your doctor or child health nurse: bodies' own pages on the signs to get checked are linked below." },
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Development" },
  { id: "bonding", theme: "bonding", title: "Closeness and bonding" },
  { id: "talking", theme: "talking", title: "Talking, singing and reading" },
  { id: "play", theme: "play", title: "Play and toys" },
  { id: "moving", theme: "moving", title: "Tummy time and moving" },
  { id: "screens", theme: "screens", title: "Screens" },
];

// Signposts: bodies' own pages on when to get a baby's development or hearing checked (not restated here).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [
  { section: "normal", kind: "development", says: { RCN: ["rcn-movement-play"], SPF: ["spf-langage"] } },
];

/** This topic, for the age page (themes.ts, age-0-3m.ts). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "play", title: "Play and development", sections: SECTIONS, points: POINTS, bodies: BODIES, translated: TRANSLATED,
  BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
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
