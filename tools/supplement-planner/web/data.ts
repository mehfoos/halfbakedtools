// Everything the tool says about supplements, pairs, forms and amounts. Each statement carries the ids of the
// references it rests on (references.json). What was read for each, and when, is in VERIFICATION.md.

export const SUPPLEMENT_IDS = ["vitamin-a", "vitamin-b6", "vitamin-b12", "vitamin-c", "vitamin-d", "vitamin-e", "vitamin-k", "folate",
  "calcium", "copper", "iron", "magnesium", "selenium", "zinc", "omega-3"] as const;
export type SuppId = (typeof SUPPLEMENT_IDS)[number];

/** A sentence or two of plain text, and the references behind it. */
export interface Fact { text: string; refs: string[] }

/** empty: best on an empty stomach; meal: best with a meal; any: no advice found that settles it. */
export type Food = "empty" | "meal" | "any";

export type FormRank = "better" | "fine" | "weaker" | "unclear";
export interface Form { name: string; rank: FormRank; text: string; refs: string[] }

/** Conditions that mean someone should check first. The plan lists the ones that touch what they take. */
export const CONDITIONS = {
  pregnant: "Pregnant, or could be",
  iron: "Haemochromatosis (too much iron in the body)",
  kidney: "Kidney problems or kidney stones",
  heart: "Heart disease, or a coronary stent",
  calcium: "Too much calcium in the blood, or sarcoidosis",
  gut: "Stomach ulcer, inflammatory bowel disease, haemolytic anaemia or many blood transfusions",
  b12: "B12 shortage or pernicious anaemia",
  cancer: "Cancer",
  smoke: "Smoke, or have been exposed to asbestos",
  exsmoke: "Used to smoke",
  bones: "Past the menopause, or an older man",
  wilson: "Wilson's disease",
  warfarin: "Taking warfarin",
} as const;
export type Condition = keyof typeof CONDITIONS;
export interface Warning extends Fact {
  who?: Condition[];
  /** The source says not to take it at all, rather than to ask first. */
  never?: boolean;
  /** What to name in the list of conditions, where it isn't simply the supplement. */
  as?: string;
  /** A sentence that must be read with it, so the list shows it too. */
  also?: string;
}

export interface Supplement {
  id: SuppId;
  name: string;
  food: Food;
  /** Why it goes with food, away from food, or either way. `assumed` marks a rule no source states outright. */
  foodWhy: Fact & { assumed?: boolean };
  /** Food and drink to keep away from it. */
  avoid?: Fact;
  formLine: string;
  forms: Form[];
  /** The daily amount the NHS or NIH gives as unlikely to cause harm. */
  amount: Fact;
  /** Advice on splitting or spacing doses of this one supplement. */
  tip?: Fact & { label: string };
  warnings: Warning[];
}

export const RANK_LABEL: Record<FormRank, string> = {
  better: "Better", fine: "Fine", weaker: "Weaker", unclear: "Not settled",
};

export const SUPPLEMENTS: Supplement[] = [
  {
    id: "vitamin-a", name: "Vitamin A", food: "meal",
    foodWhy: { text: "It dissolves in fat, so we put it with a meal. We found no trial of supplements that tested this.", refs: ["ods-a"], assumed: true },
    formLine: "No form is clearly best. Smokers should avoid beta-carotene.",
    forms: [
      { name: "Retinyl esters (acetate, palmitate)", rank: "fine", text: "Around 70% to 90% is absorbed.", refs: ["ods-a"] },
      { name: "Beta-carotene", rank: "unclear", text: "Absorption varies widely, from about 9% to 65%. People who smoke, or who have been exposed to asbestos, are advised not to take it.", refs: ["ods-a", "nhs-others"] },
    ],
    amount: { text: "1.5 mg (1,500 micrograms) or less a day, counting food as well, is unlikely to cause harm. Beta-carotene: no more than 7 mg a day.", refs: ["nhs-a", "nhs-others"] },
    warnings: [
      { who: ["pregnant"], never: true, text: "Pregnant: the NHS says not to take any supplement that contains vitamin A (retinol), because too much can harm the baby. Check the label of any multivitamin.", refs: ["nhs-pregnancy"] },
      { text: "If you eat liver every week, the NHS says not to take vitamin A supplements at all.", refs: ["nhs-a"] },
      { who: ["smoke"], as: "beta-carotene", never: true, text: "The NHS advises against beta-carotene supplements if you smoke or have been exposed to asbestos. In trials, large doses raised the risk of lung cancer.", refs: ["nhs-others", "ods-a"] },
      { who: ["exsmoke"], as: "beta-carotene", text: "If you used to smoke, ask before taking beta-carotene. The trials that found a higher risk of lung cancer included former smokers.", refs: ["ods-a"] },
      { who: ["bones"], as: "more than 1.5 mg of vitamin A a day", never: true, text: "More than 1.5 mg a day over many years may make bones more likely to break. The NHS says women past the menopause and older men should avoid going above that, counting food as well.", refs: ["nhs-a"] },
    ],
  },
  {
    id: "vitamin-b6", name: "Vitamin B6", food: "any",
    foodWhy: { text: "We found no advice on taking it with or without food.", refs: [] },
    formLine: "The form makes little difference.",
    forms: [
      { name: "Pyridoxine, or the active form P-5-P", rank: "fine", text: "Absorption doesn't differ much between the forms sold.", refs: ["ods-b6"] },
    ],
    amount: { text: "No more than 10 mg a day unless a doctor advises it.", refs: ["nhs-b"] },
    warnings: [{ text: "200 mg or more a day can cause a loss of feeling in the arms and legs. It usually improves after stopping, but in a few cases it has been permanent.", refs: ["nhs-b"] }],
  },
  {
    id: "vitamin-b12", name: "Vitamin B12", food: "any",
    foodWhy: { text: "We found no advice on taking it with or without food.", refs: [] },
    formLine: "No form is absorbed better than another.",
    forms: [
      { name: "Cyanocobalamin, methylcobalamin and others", rank: "fine", text: "The NIH found no evidence that absorption depends on the form.", refs: ["ods-b12"] },
      { name: "Under the tongue or swallowed", rank: "fine", text: "The two work equally well.", refs: ["ods-b12"] },
    ],
    amount: { text: "2 mg or less a day is unlikely to cause harm.", refs: ["nhs-b"] },
    warnings: [],
  },
  {
    id: "vitamin-c", name: "Vitamin C", food: "any",
    foodWhy: { text: "We found no advice on taking it with or without food. The body absorbs less than half of a dose above 1 g.", refs: ["ods-c"] },
    formLine: "Plain ascorbic acid is as good as the dearer forms.",
    forms: [
      { name: "Ascorbic acid", rank: "fine", text: "The same form as in food, and just as well absorbed.", refs: ["ods-c"] },
      { name: "Ester-C and other blends", rank: "fine", text: "The NIH describes two studies. Both found the same blood levels as with ascorbic acid. One also found more vitamin C in white blood cells.", refs: ["ods-c"] },
    ],
    amount: { text: "Less than 1,000 mg a day is unlikely to cause harm.", refs: ["nhs-c"] },
    warnings: [
      { who: ["iron"], never: true, text: "If you have haemochromatosis, you'll usually be advised to avoid vitamin C supplements. High doses could make the build-up of iron worse.", refs: ["nhs-haemochromatosis", "ods-c"] },
      { who: ["kidney"], text: "If you have kidney problems, high doses might add to the risk of kidney stones. Studies conflict.", refs: ["ods-c"] },
      { text: "More than 1,000 mg a day can cause stomach pain, diarrhoea and wind.", refs: ["nhs-c"] },
    ],
  },
  {
    id: "vitamin-d", name: "Vitamin D", food: "meal",
    foodWhy: { text: "Fat in the meal helps, though some is absorbed without it. In 50 people given one very large dose, the peak in the blood was 32% higher with a meal containing fat (95% interval 11% to 52%).", refs: ["ods-d", "d-fat-meal"] },
    formLine: "D3 raises blood levels more than D2.",
    forms: [
      { name: "D3 (colecalciferol)", rank: "better", text: "Raises vitamin D in the blood more, and for longer. Usually made from lanolin (sheep's wool); a vegan version comes from lichen.", refs: ["ods-d"] },
      { name: "D2 (ergocalciferol)", rank: "weaker", text: "Works, but taken daily the rise was about 40% smaller than with D3 across pooled studies. In people with a body mass index above 25 the gap wasn't clear.", refs: ["d2-d3", "ods-d"] },
    ],
    amount: { text: "No more than 100 micrograms (4,000 IU) a day. The NHS says 10 micrograms is enough for most people.", refs: ["nhs-d"] },
    warnings: [
      { who: ["kidney", "calcium", "heart"], text: "Ask a doctor first if you have kidney stones, serious kidney problems, too much calcium in your blood, sarcoidosis or heart disease. It may not suit you.", refs: ["nhs-colecalciferol"] },
      { who: ["pregnant"], as: "the dose of vitamin D", text: "Pregnant: you can take it, but check with a pharmacist or doctor how much.", refs: ["nhs-colecalciferol"] },
      { text: "Too much over a long time builds up calcium, which can weaken bones and damage the kidneys and heart.", refs: ["nhs-d"] },
    ],
  },
  {
    id: "vitamin-e", name: "Vitamin E", food: "meal",
    foodWhy: { text: "The gut needs some fat to absorb it.", refs: ["ods-e"] },
    formLine: "Natural vitamin E is about twice as active as synthetic.",
    forms: [
      { name: "Natural (d-alpha-tocopherol)", rank: "better", text: "Milligram for milligram, about twice as active as synthetic.", refs: ["ods-e"] },
      { name: "Synthetic (dl-alpha-tocopherol)", rank: "weaker", text: "About half as active by weight.", refs: ["ods-e"] },
    ],
    amount: { text: "540 mg (800 IU) or less a day is unlikely to cause harm.", refs: ["nhs-e"] },
    warnings: [
      { text: "In a large trial, men aged 50 and over who took 400 IU a day had 17% more prostate cancer. That is below the NHS amount.", refs: ["ods-e"] },
      { text: "Trials have also found more strokes caused by bleeding, one of them at only 50 mg a day, in men who smoked. That is below the NHS amount too.", refs: ["ods-e"] },
      { who: ["heart"], text: "In people at high risk of a heart attack or stroke, one trial found 13% more heart failure at 400 IU a day. Other large trials didn't.", refs: ["ods-e"] },
    ],
  },
  {
    id: "vitamin-k", name: "Vitamin K", food: "meal",
    foodWhy: { text: "Fat helps the body take vitamin K from vegetables. We found no trial of supplements, so putting it with a meal is our assumption.", refs: ["ods-k"], assumed: true },
    formLine: "K1 and K2 (MK-7) are both well absorbed. Neither is proven better.",
    forms: [
      { name: "K2 as MK-7", rank: "fine", text: "Well absorbed, and stays in the blood longer. Whether that matters for health isn't known.", refs: ["ods-k"] },
      { name: "K1 (phylloquinone)", rank: "fine", text: "Well absorbed.", refs: ["ods-k"] },
      { name: "K2 as MK-4", rank: "unclear", text: "Also sold. The NIH says some trials found fewer broken bones, but at 15 to 45 mg a day, far above the 1 mg the NHS calls unlikely to cause harm. Trials of vitamin K for bones are mixed.", refs: ["ods-k"] },
    ],
    amount: { text: "1 mg or less a day is unlikely to cause harm.", refs: ["nhs-k"] },
    warnings: [{ who: ["warfarin"], never: true, also: "If you already take some, don't stop suddenly: ask your warfarin clinic first.", text: "Don't take it with warfarin. If you already do, don't stop suddenly: speak to your warfarin clinic first, because a change in vitamin K changes how warfarin works.", refs: ["nhs-warfarin", "ods-k"] }],
  },
  {
    id: "folate", name: "Folic acid (folate)", food: "any",
    foodWhy: { text: "Nearly all is absorbed on an empty stomach and about 85% with food, so either works.", refs: ["ods-folate"] },
    formLine: "If you could become pregnant, folic acid is the form to take. Otherwise either will do.",
    forms: [
      { name: "Folic acid, if you could become pregnant", rank: "better", text: "The form health bodies in the UK and US recommend before and during pregnancy. For everyone else our sources don't put it above methylfolate.", refs: ["ods-folate", "nhs-b"] },
      { name: "Methylfolate (5-MTHF)", rank: "fine", text: "Absorbed as well as folic acid or better, but not the form recommended before and during pregnancy.", refs: ["ods-folate"] },
    ],
    amount: { text: "1 mg or less a day is unlikely to cause harm.", refs: ["nhs-b"] },
    warnings: [
      { who: ["pregnant"], as: "the dose of folic acid", text: "Pregnant, or could be: the NHS advises 400 micrograms a day until 12 weeks. Some people need 5 mg on prescription, for example if they have diabetes or take medicine for epilepsy or HIV. Ask before taking a multivitamin with folic acid as well.", refs: ["nhs-b", "nhs-pregnancy", "nhs-folic-acid"] },
      { who: ["b12", "heart", "cancer"], text: "Ask a doctor first if you have a B12 shortage or pernicious anaemia, a coronary stent, or cancer. It may not suit you.", refs: ["nhs-folic-acid"] },
    ],
  },
  {
    id: "calcium", name: "Calcium", food: "meal",
    foodWhy: { text: "Calcium carbonate needs stomach acid, so it goes with a meal. Smaller doses are absorbed better: about 36% of 300 mg, against 28% of 1,000 mg.", refs: ["ods-calcium"] },
    formLine: "Carbonate is fine with meals. Citrate also works without food.",
    forms: [
      { name: "Calcium citrate", rank: "fine", text: "Can be taken with or without food. One review found it 22% to 27% better absorbed than carbonate.", refs: ["ods-calcium", "calcium-forms-citrate"] },
      { name: "Calcium carbonate", rank: "fine", text: "Take it with a meal. A study in 37 people found it absorbed as well as citrate that way.", refs: ["ods-calcium", "calcium-forms-same"] },
    ],
    amount: { text: "1,500 mg or less a day is unlikely to cause harm.", refs: ["nhs-calcium"] },
    tip: { label: "Splitting it", text: "If you take more than 500 mg a day, split it. Absorption is best at 500 mg or less at a time.", refs: ["ods-calcium"] },
    warnings: [
      { who: ["kidney"], text: "High doses from supplements might raise the risk of kidney stones. One large trial of calcium with vitamin D found this; later reviews didn't.", refs: ["ods-calcium"] },
      { text: "It can cause wind, bloating and constipation. More than 1,500 mg a day can cause stomach pain and diarrhoea.", refs: ["ods-calcium", "nhs-calcium"] },
    ],
  },
  {
    id: "copper", name: "Copper", food: "any",
    foodWhy: { text: "We found no advice on taking it with or without food.", refs: [] },
    formLine: "Nobody has compared the forms.",
    forms: [{ name: "Any form", rank: "unclear", text: "The NIH knows of no study that compares them.", refs: ["ods-copper"] }],
    amount: { text: "10 mg or less a day, counting food and water, is unlikely to cause harm.", refs: ["nhs-others"] },
    warnings: [
      { who: ["wilson"], text: "If you have Wilson's disease, copper builds up in the body and can poison you. Ask your doctor first.", refs: ["ods-copper"] },
      { text: "High doses can cause sickness, stomach pain and diarrhoea and, over a long time, damage the liver and kidneys.", refs: ["nhs-others"] },
    ],
  },
  {
    id: "iron", name: "Iron", food: "empty",
    foodWhy: { text: "The NHS says an empty stomach is best, with water or orange juice. If it upsets your stomach, take it with or after food.", refs: ["nhs-ferrous-sulfate"] },
    avoid: { text: "Not at the same time as tea, coffee, milk, other dairy products or eggs. Coffee cut the iron absorbed from a tablet by 54% in a study of 34 women. With food, coffee an hour before the meal made no difference; an hour after, it did.", refs: ["nhs-ferrous-sulfate", "iron-coffee-c", "coffee-meal"] },
    formLine: "Look for a ferrous form, not ferric. Bisglycinate may be gentler.",
    forms: [
      { name: "Ferrous sulfate, fumarate or gluconate", rank: "better", text: "Ferrous iron is better absorbed than ferric. Ferrous sulfate often upsets the gut: more than twice the odds of side effects as a dummy pill (20 trials).", refs: ["ods-iron", "iron-side-effects"] },
      { name: "Ferrous bisglycinate", rank: "unclear", text: "Fewer gut side effects in pregnancy trials, but the certainty is very low.", refs: ["iron-bisglycinate"] },
      { name: "Carbonyl iron, heme iron, polysaccharide iron", rank: "unclear", text: "The NIH says these might upset the gut less than ferrous or ferric salts.", refs: ["ods-iron"] },
      { name: "Ferric forms", rank: "weaker", text: "Less well absorbed than ferrous.", refs: ["ods-iron"] },
    ],
    amount: { text: "17 mg or less a day is unlikely to cause harm. Keep taking a higher dose if a GP advised it.", refs: ["nhs-iron"] },
    tip: { label: "Every other day", text: "Every other day is an option the NHS gives if side effects bother you. Pooled trials (1,014 people) found no clear difference in blood results between daily and alternate days.", refs: ["nhs-ferrous-sulfate", "iron-alternate"] },
    warnings: [
      { text: "Keep it out of children's reach. Very high doses can be fatal, particularly for children.", refs: ["nhs-iron"] },
      { who: ["iron"], never: true, text: "If you have haemochromatosis, you'll usually be advised to avoid iron supplements.", refs: ["nhs-haemochromatosis", "ods-iron"] },
      { who: ["gut"], text: "Ask a doctor first if you have a stomach ulcer, inflammatory bowel disease, haemolytic anaemia or blood in your pee, or have had many blood transfusions. It may not suit you.", refs: ["nhs-ferrous-sulfate"] },
      { who: ["pregnant"], text: "Pregnant, or trying to be: you may be able to take iron tablets, but the NHS says to get advice first.", refs: ["nhs-ferrous-sulfate"] },
      { text: "More than 20 mg a day can cause constipation, sickness and stomach pain.", refs: ["nhs-iron"] },
    ],
  },
  {
    id: "magnesium", name: "Magnesium", food: "any",
    foodWhy: { text: "We found no advice on taking it with or without food.", refs: [] },
    formLine: "Citrate, chloride, lactate and aspartate are absorbed better than oxide.",
    forms: [
      { name: "Citrate, chloride, lactate, aspartate", rank: "better", text: "Absorbed more fully in small studies.", refs: ["ods-magnesium", "magnesium-forms"] },
      { name: "Oxide", rank: "weaker", text: "Only about 4% was absorbed in one study. But over 24 weeks oxide, sulfate and citrate raised blood magnesium by similar amounts, though citrate raised it more in urine, a sign that more was absorbed.", refs: ["magnesium-oxide", "magnesium-24-weeks"] },
      { name: "Glycinate", rank: "unclear", text: "Sold as better absorbed. We found no absorption trial in healthy people.", refs: [] },
    ],
    amount: { text: "400 mg or less a day from supplements is unlikely to cause harm.", refs: ["nhs-others"] },
    warnings: [
      { text: "High doses can cause diarrhoea, nausea and cramps.", refs: ["ods-magnesium"] },
      { who: ["kidney"], text: "If your kidneys don't work well, magnesium can build up to a harmful level.", refs: ["ods-magnesium"] },
    ],
  },
  {
    id: "selenium", name: "Selenium", food: "any",
    foodWhy: { text: "We found no advice on taking it with or without food.", refs: [] },
    formLine: "All the common forms are well absorbed.",
    forms: [
      { name: "Selenomethionine, selenium yeast, selenite, selenate", rank: "fine", text: "Up to about 90% is absorbed. Selenite is the only one with a possible clash with vitamin C.", refs: ["ods-selenium", "selenium-c"] },
    ],
    amount: { text: "350 micrograms or less a day is unlikely to cause harm.", refs: ["nhs-others"] },
    warnings: [{ text: "Too much can make hair and nails fall out.", refs: ["nhs-others"] }],
  },
  {
    id: "zinc", name: "Zinc", food: "any",
    foodWhy: { text: "We found no advice that settles whether to take it with food.", refs: [] },
    formLine: "Citrate and gluconate are absorbed better than oxide.",
    forms: [
      { name: "Citrate or gluconate", rank: "better", text: "About 61% absorbed, in 15 adults.", refs: ["zinc-forms"] },
      { name: "Oxide", rank: "weaker", text: "About 50% absorbed in the same study, and 3 of the 15 took in little or none.", refs: ["zinc-forms"] },
    ],
    amount: { text: "No more than 25 mg a day unless a doctor advises it.", refs: ["nhs-others"] },
    warnings: [{ text: "50 mg a day or more for weeks can leave you short of copper.", refs: ["ods-zinc"] }],
  },
  {
    id: "omega-3", name: "Omega-3 (fish or algal oil)", food: "meal",
    foodWhy: { text: "Fat in the meal helps, most of all for the ethyl ester form: about three times as much was absorbed with a high-fat meal.", refs: ["omega3-fat-meal", "omega3-low-fat"] },
    formLine: "Triglyceride forms may be absorbed a little better. Studies disagree.",
    forms: [
      { name: "Triglyceride (natural or re-esterified)", rank: "unclear", text: "The NIH says somewhat better absorbed than ethyl esters. One two-week trial found a gap. A four-week trial found no clear difference in EPA and DHA together, though DHA alone was lowest with ethyl ester.", refs: ["ods-omega3", "omega3-forms-differ", "omega3-forms-same"] },
      { name: "Ethyl ester", rank: "unclear", text: "Still raises omega-3 levels. Take it with a meal that contains fat.", refs: ["ods-omega3", "omega3-fat-meal"] },
      { name: "Algal oil", rank: "fine", text: "A vegan source. Its DHA was as well absorbed as the DHA in salmon.", refs: ["ods-omega3"] },
    ],
    amount: { text: "Up to about 5 g a day of EPA and DHA together appears safe, according to the European Food Safety Authority.", refs: ["ods-omega3"] },
    warnings: [
      { who: ["pregnant"], as: "cod liver oil", never: true, text: "Cod liver oil also holds vitamins A and D. Count them in your totals, and don't take it if you're pregnant.", refs: ["ods-omega3", "nhs-pregnancy"] },
      { who: ["heart"], text: "If you have heart disease or are at high risk of it: 4 g a day for years slightly raised the risk of an irregular heartbeat (atrial fibrillation).", refs: ["ods-omega3"] },
    ],
  },
];

export const byId = new Map(SUPPLEMENTS.map((s) => [s.id, s]));
export const nameOf = (id: SuppId) => byId.get(id)!.name;
/** The name inside a sentence: "vitamin D", "iron", "folic acid", "omega-3". */
export const shortName = (id: SuppId) => {
  if (id === "folate") return "folic acid";
  if (id === "omega-3") return "omega-3";
  const n = nameOf(id);
  return n[0].toLowerCase() + n.slice(1);
};

// ---- Pairs ----------------------------------------------------------------------------------------------------------

/** apart: an official body says so, or names the two as not mixing. study: only studies suggest it, so only the
 *  "Best absorption" setting separates them. dose: amounts matter, not timing. ok / helps: no reason to separate. */
export type Verdict = "apart" | "study" | "dose" | "ok" | "helps" | "unclear";
export type Evidence = "official" | "trials" | "small" | "disagree" | "lab";

export const EVIDENCE_LABEL: Record<Evidence, string> = {
  official: "Official guidance", trials: "Trials in people", small: "Small studies", disagree: "Studies disagree", lab: "Lab studies only",
};
export const EVIDENCE_MEANING: Record<Evidence, string> = {
  official: "The NIH or the NHS gives advice or a caution about taking both",
  trials: "Tested by giving both to people",
  small: "Tested in people, but only in small or indirect studies",
  disagree: "Tested in people, with results that point different ways",
  lab: "Seen in cells or animals, not tested in people",
};

export interface Pair {
  a: SuppId; b: SuppId;
  verdict: Verdict;
  evidence: Evidence;
  head: string;
  facts: Fact[];
  /** Shown to someone who takes one of the two: is the other worth adding? Keyed by the one they take. */
  add?: Partial<Record<SuppId, Fact & { head: string }>>;
}

/** One laboratory study covers every pair of vitamins A, D, E and K. What it found differs from pair to pair. */
const cells = (found: string): Fact => ({ text: `${found} We found no study that tested it in people taking both.`, refs: ["fat-soluble-cells"] });

export const PAIRS: Pair[] = [
  {
    a: "calcium", b: "iron", verdict: "apart", evidence: "official",
    head: "Take them at different times",
    facts: [
      { text: "The NIH says experts recommend this, and the NHS lists calcium among supplements that may not mix well with iron.", refs: ["ods-iron", "nhs-ferrous-sulfate"] },
      { text: "The effect looks modest. Across pooled studies, high calcium lowered iron absorption by about 5.6 percentage points. Iron stores (ferritin) were lower with more calcium, but haemoglobin wasn't. The authors say the evidence is too weak for confident advice, and doubt that separating the two in pregnancy changes much.", refs: ["iron-calcium-review"] },
      { text: "The form matters. On an empty stomach, 600 mg of calcium as citrate cut iron absorption by 49%, while carbonate didn't. With food, both did.", refs: ["iron-calcium-forms"] },
      { text: "In 195 children, iron treated anaemia just as well with calcium as without it.", refs: ["iron-calcium-trial"] },
    ],
  },
  {
    a: "iron", b: "zinc", verdict: "apart", evidence: "official",
    head: "Better at different times",
    facts: [
      { text: "The NIH says 25 mg of iron or more, taken with zinc, can lower zinc absorption. The NHS lists zinc among supplements that may not mix well with iron.", refs: ["ods-zinc", "nhs-ferrous-sulfate"] },
      { text: "It works both ways: in 14 people, about 12 mg of zinc in water cut iron absorption by 56%. A dose about 20 times smaller had no effect.", refs: ["iron-zinc-water"] },
      { text: "Taking both still works. In a three-month trial, 30 mg of each in one daily dose raised iron and zinc levels. A review found that iron levels improve less when zinc is taken too, but saw no strong reason to avoid the combination.", refs: ["iron-zinc-trial", "iron-zinc-review"] },
    ],
  },
  {
    a: "iron", b: "magnesium", verdict: "apart", evidence: "official",
    head: "Better at different times",
    facts: [
      { text: "The NHS names magnesium among the things that may affect how iron tablets work.", refs: ["nhs-ferrous-fumarate"] },
      { text: "The studies are thin and disagree. In 13 people, a very large dose of magnesium hydroxide roughly halved the iron reaching the blood, even taken an hour after the iron. An ordinary dose of magnesium aspartate, taken with iron, made no difference to the iron in the blood over three hours.", refs: ["iron-magnesium", "iron-magnesium-aspartate"] },
      { text: "Far more iron was absorbed from iron alone (8.1 mg) than from pregnancy tablets that also held calcium and magnesium (1.8 to 3.0 mg).", refs: ["prenatal-tablets"] },
    ],
  },
  {
    a: "iron", b: "vitamin-c", verdict: "helps", evidence: "trials",
    head: "Fine together, and may help a little",
    facts: [
      { text: "In 34 women low in iron, 80 mg of vitamin C raised absorption from an iron tablet by 30%. A dose of 500 mg did no better.", refs: ["iron-coffee-c"] },
      { text: "It didn't change results in practice: 440 people with anaemia recovered as well on iron alone as on iron with vitamin C.", refs: ["iron-c-trial"] },
      { text: "Not if you have haemochromatosis: you'll usually be advised to avoid both.", refs: ["nhs-haemochromatosis", "ods-iron"] },
    ],
    add: { iron: { head: "Not needed", text: "Vitamin C raises iron absorption a little, but in a trial of 440 people it made no difference to anaemia. The NHS suggests taking iron with water or orange juice.", refs: ["iron-c-trial", "nhs-ferrous-sulfate"] } },
  },
  {
    a: "copper", b: "iron", verdict: "ok", evidence: "small",
    head: "No clash found",
    facts: [{ text: "Copper didn't lower iron absorption in 29 people, but they took only 0.5 mg of iron, far less than a tablet holds. Doses of 100 mg and 400 mg of iron didn't lower copper absorption in 11.", refs: ["iron-copper", "iron-zinc-copper"] }],
  },
  {
    a: "iron", b: "vitamin-a", verdict: "unclear", evidence: "disagree",
    head: "No clear reason to separate them",
    facts: [{ text: "One group found that vitamin A raised iron absorption from cereal meals. A later set of five studies couldn't repeat it, and one way of analysing them showed a slight fall.", refs: ["iron-a-cereal", "iron-a-none"] }],
  },
  {
    a: "calcium", b: "zinc", verdict: "study", evidence: "disagree",
    head: "Possibly better apart",
    facts: [
      { text: "In single doses, calcium cut zinc absorption: by 50% when 600 mg was taken with a meal, and by more in a study of nine women.", refs: ["zinc-calcium-meal", "zinc-calcium-forms"] },
      { text: "Over weeks it is less clear. One study found zinc balance fell; another, in 26 girls taking 1,000 mg of calcium a day, found no significant change.", refs: ["zinc-calcium-meal", "zinc-calcium-longer"] },
    ],
  },
  {
    a: "copper", b: "zinc", verdict: "dose", evidence: "official",
    head: "The amount of zinc matters, not the timing",
    facts: [
      { text: "50 mg of zinc a day or more for weeks can lower copper absorption and leave you short of copper. We found nothing to show that spacing them prevents it.", refs: ["ods-zinc"] },
      { text: "Six weeks of 50 mg a day lowered one marker of copper but not others. Reports of anaemia from copper shortage start at about 50 mg a day.", refs: ["zinc-copper-six-weeks", "zinc-copper-cases"] },
    ],
    add: { zinc: { head: "Only a question at high doses", text: "Below the NHS limit of 25 mg of zinc a day we found no reason to add copper. At 50 mg or more for weeks, copper shortage is a real risk, so check with a doctor or pharmacist first.", refs: ["nhs-others", "ods-zinc"] } },
  },
  {
    a: "magnesium", b: "zinc", verdict: "dose", evidence: "small",
    head: "Only a clash at very high doses",
    facts: [{ text: "Zinc lowered magnesium absorption at 142 mg a day, more than five times the NHS limit for zinc.", refs: ["zinc-magnesium", "ods-zinc", "nhs-others"] }],
  },
  {
    a: "calcium", b: "magnesium", verdict: "unclear", evidence: "disagree",
    head: "No clear reason to separate them",
    facts: [
      { text: "Adding magnesium made no difference to calcium absorption in five men. In 20 women it was 23.5% lower after four weeks, but the study's design can't rule out other causes.", refs: ["calcium-magnesium-none", "calcium-magnesium-lower"] },
      { text: "Neither study compared taking them together with taking them apart.", refs: ["calcium-magnesium-none", "calcium-magnesium-lower"] },
    ],
  },
  {
    a: "vitamin-b12", b: "vitamin-c", verdict: "ok", evidence: "small",
    head: "An old warning that didn't hold up",
    facts: [
      { text: "A claim that vitamin C destroys B12 was traced to a fault in the laboratory test, and the NIH says later studies didn't confirm it.", refs: ["b12-c-lab", "ods-c"] },
      { text: "Twenty children with spina bifida who took 1.5 g or more of vitamin C a day for years had normal B12.", refs: ["b12-c-children"] },
    ],
  },
  {
    a: "copper", b: "vitamin-c", verdict: "dose", evidence: "small",
    head: "No clash in absorption",
    facts: [{ text: "About 600 mg of vitamin C a day didn't change copper absorption. It did lower the activity of one copper-carrying protein; in a second study, at 1.5 g a day, this stayed within the normal range. The NIH says reports of lower copper weren't confirmed.", refs: ["copper-c-absorption", "copper-c-activity", "ods-c"] }],
  },
  {
    a: "selenium", b: "vitamin-c", verdict: "study", evidence: "small",
    head: "Better apart if your selenium is sodium selenite",
    facts: [
      { text: "In a study of 10 women, 1 g of vitamin C taken with sodium selenite on an empty stomach stopped almost all the selenium being absorbed.", refs: ["selenium-c"] },
      { text: "With a light breakfast, 60 mg of vitamin C in orange juice didn't lower it. Nobody tested a large dose with a meal, so keeping them apart at every dose and at meals is our caution, not a finding.", refs: ["selenium-c"] },
      { text: "Vitamin C made no difference to selenate. We found nothing on selenomethionine or selenium yeast.", refs: ["selenate-c"] },
    ],
  },
  {
    a: "vitamin-d", b: "vitamin-k", verdict: "ok", evidence: "disagree",
    head: "Fine together, but not proven to help",
    facts: [
      { text: "They are often sold as a pair. Adding K2 to vitamin D and calcium didn't slow bone loss in 142 women over three years.", refs: ["k2-bone"] },
      { text: "In people with heavy calcium build-up in the heart's arteries, the pair slowed it in one trial of 398. In another, of 365 men with calcium in a heart valve, it made no clear difference to the valve or the arteries. Both compared the pair with a dummy pill, so they can't show whether K2 adds anything to D3.", refs: ["k2-d3-artery", "k2-d3-valve"] },
      cells("In cells, vitamins D and K competed to be absorbed."),
    ],
    add: { "vitamin-d": { head: "Not shown to add anything", text: "We found no trial comparing D3 with K2 against D3 alone. Adding K2 to vitamin D and calcium made no difference to bone density over three years.", refs: ["k2-bone"] } },
  },
  {
    a: "magnesium", b: "vitamin-d", verdict: "ok", evidence: "disagree",
    head: "Fine together",
    facts: [
      { text: "In one trial of 95 adults who were overweight or obese, vitamin D rose most in those who also took magnesium, but the summary doesn't say whether the gap was more than chance. In another, of 180 people, magnesium raised vitamin D levels that started near 75 nmol/L and lowered ones that started higher.", refs: ["d-magnesium-trial", "d-magnesium-status"] },
      { text: "Neither tested taking them at the same moment.", refs: ["d-magnesium-trial", "d-magnesium-status"] },
    ],
    add: { "vitamin-d": { head: "Not settled", text: "In one trial, vitamin D rose most in people who also took magnesium, but the gap may have been chance. In another, the effect depended on the starting level.", refs: ["d-magnesium-trial", "d-magnesium-status"] } },
  },
  {
    a: "calcium", b: "vitamin-d", verdict: "dose", evidence: "official",
    head: "Fine at the same time, but watch the total",
    facts: [
      { text: "In 36,282 women past the menopause, 1,000 mg of calcium with 10 micrograms of vitamin D a day for seven years raised the risk of kidney stones by 17%. Shorter trials found no more stones, but did find more calcium in the blood and urine.", refs: ["ods-d"] },
      { text: "The NHS lists calcium, and anything else with vitamin D in it, among things that may not mix well with vitamin D (colecalciferol). If you take both, tell a pharmacist or doctor, above all if you have had kidney stones.", refs: ["nhs-colecalciferol"] },
      { text: "The body needs vitamin D to absorb calcium well. We found no study showing they must be taken at the same moment.", refs: ["ods-calcium"] },
      { text: "Extra vitamin D adds little unless you are very short of it. Among women who started low, going from the lowest to the highest levels took calcium absorption from about 52% to 58% in older women, and made no difference in young women. The older women's study concluded that it matters only below about 25 nmol/L.", refs: ["d-calcium-older", "d-calcium-young"] },
    ],
    add: { calcium: { head: "Useful if you are very short of it", text: "You need some vitamin D to absorb calcium, but extra adds little unless your level is very low. The two together for years raised the risk of kidney stones in one large trial, so ask a pharmacist if you've had them.", refs: ["ods-calcium", "d-calcium-older", "ods-d"] } },
  },
  {
    a: "vitamin-e", b: "vitamin-k", verdict: "dose", evidence: "small",
    head: "Only a concern with a lot of vitamin E",
    facts: [
      { text: "1,000 IU of vitamin E a day for 12 weeks worsened one of three markers of vitamin K.", refs: ["e-k-trial"] },
      cells("In cells, vitamins E and K competed to be absorbed."),
    ],
  },
  ...([
    ["vitamin-a", "vitamin-d", "In cells, vitamin A lowered the uptake of vitamin D, but not the other way round."],
    ["vitamin-a", "vitamin-e", "In cells, vitamin A lowered the uptake of vitamin E, while vitamin E raised the uptake of vitamin A."],
    ["vitamin-a", "vitamin-k", "In cells, vitamin A lowered the uptake of vitamin K, but not the other way round."],
    ["vitamin-d", "vitamin-e", "In cells, vitamins D and E competed to be absorbed."],
  ] as [SuppId, SuppId, string][]).map(([a, b, found]): Pair =>
    ({ a, b, verdict: "unclear", evidence: "lab", head: "No clash shown in people", facts: [cells(found)] })),
  {
    a: "folate", b: "zinc", verdict: "ok", evidence: "small",
    head: "No clash found",
    facts: [{ text: "Three small studies found that folic acid didn't lower zinc absorption or zinc levels, even at 10 mg a day for months.", refs: ["folate-zinc-dose", "folate-zinc-crossover", "folate-zinc-months"] }],
  },
  {
    a: "folate", b: "vitamin-b12", verdict: "dose", evidence: "official",
    head: "Fine together, but high folic acid can hide a B12 shortage",
    facts: [
      { text: "More than 1 mg of folic acid a day can hide the signs of a B12 shortage, which can damage nerves if it is missed.", refs: ["nhs-b"] },
      { text: "Whether high folic acid makes a B12 shortage worse is disputed and hasn't been properly tested.", refs: ["folate-b12"] },
    ],
    add: { folate: { head: "Only if you may be short of B12", text: "More than 1 mg of folic acid a day can hide a B12 shortage. If you might be low, get tested rather than guess.", refs: ["nhs-b"] } },
  },
];

const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);
const pairIndex = new Map(PAIRS.map((p) => [pairKey(p.a, p.b), p]));
export const pairOf = (a: SuppId, b: SuppId): Pair | undefined => pairIndex.get(pairKey(a, b));

/** Ready-made contents for tablets that hold several things. The person changes them to match their label. */
export const PRESETS: { id: string; name: string; parts: SuppId[] }[] = [
  { id: "multi", name: "Multivitamin with minerals", parts: SUPPLEMENT_IDS.filter((s) => s !== "omega-3") },
  { id: "vitamins", name: "Multivitamin without minerals", parts: ["vitamin-a", "vitamin-b6", "vitamin-b12", "vitamin-c", "vitamin-d", "vitamin-e", "vitamin-k", "folate"] },
  { id: "cal-d", name: "Calcium with vitamin D", parts: ["calcium", "vitamin-d"] },
  { id: "d-k", name: "Vitamin D with K2", parts: ["vitamin-d", "vitamin-k"] },
  { id: "zma", name: "Zinc, magnesium and B6", parts: ["vitamin-b6", "magnesium", "zinc"] },
  { id: "b", name: "B vitamins", parts: ["vitamin-b6", "vitamin-b12", "folate"] },
  { id: "iron-c", name: "Iron with vitamin C", parts: ["vitamin-c", "iron"] },
  { id: "other", name: "Another combined tablet", parts: [] },
];

/** True for a line that only reports finding nothing, the one kind of statement allowed without a reference. */
export const saysNothingFound = (f: Fact) => /\bfound no\b/i.test(f.text);
