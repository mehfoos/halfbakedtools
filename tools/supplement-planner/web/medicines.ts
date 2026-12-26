// Medicines the NIH fact sheets and NHS pages name, and what they say about the supplements in this tool. It is a list
// of warnings, never a check that a medicine is safe with a supplement (owner's decision, 25 Dec 2026).
import type { Fact, SuppId } from "./data.ts";

export interface MedicineNote extends Fact {
  with: SuppId[];
  /** Only where a source gives a time. */
  gap?: string;
  /** Something the tool has no tick for, such as biotin. The note is then shown whatever is ticked. */
  other?: string;
}
export interface Medicine {
  id: string; name: string; examples?: string; notes: MedicineNote[];
  /** Taken alone first thing on an empty stomach, so the plan must not suggest that time for iron. */
  morning?: string;
}

const MINERAL_GAP = "Take the antibiotic at least 2 hours before the magnesium or zinc, or 4 to 6 hours after.";

export const MEDICINES: Medicine[] = [
  { id: "antacids", name: "Antacids", examples: "indigestion remedies", notes: [
    { with: ["iron"], gap: "Leave 2 to 4 hours between an antacid and iron.", text: "Antacids may stop iron tablets working as well. For Gaviscon, the NHS says 2 hours before or after.", refs: ["nhs-antacids", "nhs-gaviscon", "nhs-ferrous-sulfate"] },
    { with: ["calcium", "magnesium"], text: "Many antacids contain calcium or magnesium, so they add to your total. Check the label.", refs: ["nhs-antacids"] }] },
  { id: "tetracyclines", name: "Antibiotics: tetracyclines", examples: "doxycycline, lymecycline", notes: [
    { with: ["magnesium", "zinc"], gap: MINERAL_GAP, text: "They bind to each other in the gut.", refs: ["ods-magnesium", "ods-zinc"] },
    { with: ["iron"], text: "The NHS lists iron as not mixing well with these, but gives no number of hours. Ask a pharmacist how far apart to take them.", refs: ["nhs-doxycycline", "nhs-lymecycline"] },
    { with: ["calcium"], text: "The NHS says calcium can affect how lymecycline works, but gives no number of hours. Ask a pharmacist how far apart to take them.", refs: ["nhs-lymecycline"] }] },
  { id: "quinolones", name: "Antibiotics: quinolones", examples: "ciprofloxacin, levofloxacin, moxifloxacin", notes: [
    { with: ["calcium"], gap: "Take the antibiotic 2 hours before or 2 hours after calcium.", text: "Calcium lowers the amount of antibiotic absorbed.", refs: ["ods-calcium", "nhs-ciprofloxacin"] },
    { with: ["magnesium", "zinc"], gap: MINERAL_GAP, text: "They bind to each other in the gut.", refs: ["ods-magnesium", "ods-zinc"] },
    { with: ["iron"], text: "The NHS lists ciprofloxacin among medicines that may affect how iron works, but gives no number of hours. Ask a pharmacist how far apart to take them.", refs: ["nhs-ferrous-fumarate"] }] },
  { id: "other-antibiotics", name: "Antibiotics: co-trimoxazole, chloramphenicol", notes: [
    { with: ["folate"], text: "May not mix well with folic acid.", refs: ["nhs-folic-acid"] }] },
  { id: "cephalosporins", name: "Antibiotics: cefoperazone and similar", notes: [
    { with: ["vitamin-k"], text: "Can lower vitamin K. Supplements are usually not needed.", refs: ["ods-k"] }] },
  { id: "aspirin", name: "Aspirin", notes: [
    { with: ["folate"], text: "May not mix well with folic acid.", refs: ["nhs-folic-acid"] },
    { with: ["vitamin-e"], text: "Large doses of vitamin E can raise the risk of bleeding with medicines that stop clots forming.", refs: ["ods-e"] }] },
  { id: "warfarin", name: "Blood thinners: warfarin", examples: "also acenocoumarol, phenprocoumon", notes: [
    { with: ["vitamin-k"], text: "The NHS says not to take vitamin K supplements while on warfarin. Check multivitamins for it too. If you already take some, don't stop suddenly: changes in vitamin K can make warfarin work too much or too little, so speak to your warfarin clinic first.", refs: ["nhs-warfarin", "ods-k", "ods-multi"] },
    { with: ["vitamin-e"], text: "Large doses of vitamin E can raise the risk of bleeding, probably above 400 IU a day.", refs: ["ods-e"] },
    { with: ["omega-3"], text: "Fish oil might lengthen clotting time, though most research at 3 to 6 g a day found no significant effect.", refs: ["ods-omega3"] }] },
  { id: "blood-thinners", name: "Blood thinners: others", examples: "such as apixaban, rivaroxaban and clopidogrel", notes: [
    { with: ["vitamin-e"], text: "Large doses of vitamin E can raise the risk of bleeding with medicines that stop clots forming. The NIH warns about the whole group; the three names here are our examples.", refs: ["ods-e"] }] },
  { id: "bisphosphonates", name: "Bone medicines: bisphosphonates", examples: "alendronic acid", morning: "your bone medicine", notes: [
    { with: ["magnesium"], gap: "Take magnesium at least 2 hours after the medicine.", text: "Magnesium can lower the amount of medicine absorbed. The NIH says 2 hours before or after, but alendronic acid is taken before anything else in the morning. The NHS says to tell your doctor if you take magnesium.", refs: ["ods-magnesium", "nhs-alendronic", "nhs-alendronic-how"] },
    { with: ["calcium", "iron", "zinc"], gap: "Wait at least 30 minutes after alendronic acid before any other medicine.", text: "Don't take these at the same time in the morning. The 30 minutes is the NHS's general rule for other medicines. It also says to tell your doctor if you take supplements containing any of these.", refs: ["nhs-alendronic", "nhs-alendronic-how"] }] },
  { id: "chemo", name: "Cancer treatment: chemotherapy or radiotherapy", notes: [
    { with: ["vitamin-c", "vitamin-e"], text: "Antioxidants might protect cancer cells from treatment. The evidence is disputed, and oncologists generally advise against them. Ask your cancer team first.", refs: ["ods-e", "ods-c"] },
    { with: ["selenium"], text: "Cisplatin can lower selenium. Whether that matters isn't known.", refs: ["ods-selenium"] }] },
  { id: "statins", name: "Cholesterol medicines: statins", examples: "atorvastatin, simvastatin", notes: [
    { with: ["vitamin-d"], text: "High doses of vitamin D might make atorvastatin, lovastatin and simvastatin work less well.", refs: ["ods-d"] },
    { with: ["vitamin-c", "vitamin-e", "selenium"], text: "With simvastatin and niacin together: a mix of antioxidants blunted the rise in 'good' (HDL) cholesterol.", refs: ["ods-e", "ods-c"] }] },
  { id: "bile", name: "Cholesterol medicines: colestyramine, colestipol", notes: [
    { with: ["vitamin-k", "vitamin-a", "vitamin-d", "vitamin-e"], text: "Can lower absorption of vitamin K and other vitamins that dissolve in fat.", refs: ["ods-k"] }] },
  { id: "metformin", name: "Diabetes: metformin", notes: [
    { with: ["vitamin-b12"], text: "Can lower your vitamin B12.", refs: ["ods-b12", "nhs-metformin"] }] },
  { id: "digoxin", name: "Digoxin", notes: [
    { with: ["vitamin-d"], text: "May not mix well with vitamin D.", refs: ["nhs-colecalciferol"] }] },
  { id: "epilepsy", name: "Epilepsy medicines", examples: "phenytoin, carbamazepine, valproate, phenobarbital, primidone", notes: [
    { with: ["folate"], text: "Folic acid might lower the level of the medicine, and these medicines can lower folate. Check before you start folic acid. If you could become pregnant, you may need a higher dose of folic acid (5 mg) on prescription.", refs: ["ods-folate", "nhs-folic-acid", "nhs-pregnancy"] },
    { with: ["vitamin-b6"], text: "200 mg a day of B6 lowered phenytoin and phenobarbital levels in some studies. Some of these medicines also lower B6.", refs: ["ods-b6"] },
    { with: ["vitamin-d"], text: "Carbamazepine may not mix well with vitamin D.", refs: ["nhs-colecalciferol"] }] },
  { id: "dolutegravir", name: "HIV medicines", examples: "dolutegravir", notes: [
    { with: ["folate"], text: "If you could become pregnant, you may need a higher dose of folic acid (5 mg) on prescription.", refs: ["nhs-pregnancy"] },
    { with: ["calcium"], gap: "Take dolutegravir 2 hours before or 6 hours after calcium.", text: "Calcium can lower dolutegravir levels a lot.", refs: ["ods-calcium"] }] },
  { id: "lithium", name: "Lithium", notes: [
    { with: ["calcium"], text: "Taking both could raise the risk of too much calcium in the blood.", refs: ["ods-calcium"] },
    { with: ["folate"], text: "May not mix well with folic acid.", refs: ["nhs-folic-acid"] }] },
  { id: "clozapine", name: "Clozapine", notes: [
    { with: ["iron"], text: "May not mix well with iron tablets.", refs: ["nhs-ferrous-sulfate"] }] },
  { id: "methotrexate", name: "Methotrexate", notes: [
    { with: ["folate"], gap: "Take folic acid on a different day from methotrexate.", text: "Folic acid is often prescribed with it to cut side effects. If you take methotrexate for cancer, ask your oncologist before taking any folate.", refs: ["nhs-methotrexate", "ods-folate"] }] },
  { id: "orlistat", name: "Orlistat (Alli, Xenical)", notes: [
    { with: ["vitamin-a", "vitamin-d", "vitamin-e", "vitamin-k"], text: "Lowers absorption of vitamins that dissolve in fat.", refs: ["ods-a", "ods-d", "ods-k"] },
    { with: ["vitamin-k"], text: "If you take warfarin too, orlistat might make your blood take longer to clot.", refs: ["ods-k"] }] },
  { id: "parkinsons", name: "Parkinson's: levodopa, co-beneldopa, entacapone", notes: [
    { with: ["iron"], text: "Iron can lower the amount of levodopa absorbed, so it may work less well.", refs: ["ods-iron", "nhs-cobeneldopa", "nhs-ferrous-sulfate"] }] },
  { id: "penicillamine", name: "Penicillamine", notes: [
    { with: ["zinc"], gap: "Take them at least 1 hour apart.", text: "Zinc can lower the amount absorbed and weaken its effect.", refs: ["ods-zinc"] }] },
  { id: "retinoids", name: "Retinoids", examples: "isotretinoin, acitretin, bexarotene", notes: [
    { with: ["vitamin-a"], text: "They are related to vitamin A. Taking both raises the risk of vitamin A poisoning.", refs: ["ods-a", "nhs-isotretinoin"] }] },
  { id: "calcipotriol", name: "Psoriasis: calcipotriol", notes: [
    { with: ["vitamin-d", "calcium"], text: "Calcipotriol is a type of vitamin D. The NHS lists both supplements as not mixing well with it. Too much calcium in the blood is one of its side effects.", refs: ["nhs-calcipotriol"] }] },
  { id: "ppi", name: "Stomach acid medicines", examples: "omeprazole, lansoprazole, cimetidine", notes: [
    { with: ["vitamin-b12"], text: "Can lower B12, mostly after a year or more.", refs: ["ods-b12", "nhs-omeprazole", "nhs-lansoprazole"] },
    { with: ["magnesium"], text: "Omeprazole-type medicines can lower magnesium when taken for a long time.", refs: ["ods-magnesium", "nhs-lansoprazole"] },
    { with: ["iron"], text: "Omeprazole-type medicines can lower iron absorption.", refs: ["ods-iron"] }] },
  { id: "steroids", name: "Steroid tablets", examples: "prednisolone, prednisone", notes: [
    { with: ["vitamin-d", "calcium"], text: "Can lower calcium absorption and affect how the body uses vitamin D.", refs: ["ods-d", "nhs-colecalciferol"] }] },
  { id: "sulfasalazine", name: "Sulfasalazine", notes: [
    { with: ["folate"], text: "Lowers folate absorption and can leave you short. Ask whether you need more.", refs: ["ods-folate", "nhs-folic-acid"] }] },
  { id: "theophylline", name: "Theophylline", notes: [
    { with: ["vitamin-b6"], text: "People on theophylline often have low vitamin B6.", refs: ["ods-b6"] }] },
  { id: "levothyroxine", name: "Thyroid: levothyroxine", morning: "levothyroxine", notes: [
    { with: ["calcium", "iron"], gap: "US labels say to leave 4 hours between levothyroxine and iron or calcium carbonate.", text: "Don't take them at the same time in the morning, as both can stop levothyroxine being absorbed. The NHS also lists them, without a number of hours.", refs: ["ods-calcium", "ods-iron", "nhs-levothyroxine"] },
    { with: [], other: "biotin", text: "It can affect thyroid blood tests. Multivitamins and B vitamin tablets may hold it, so tell whoever arranges your test.", refs: ["nhs-levothyroxine"] }] },
  { id: "cycloserine", name: "Tuberculosis: cycloserine", notes: [
    { with: ["vitamin-b6"], text: "Makes the body lose B6. Supplements can help prevent its side effects, so ask your doctor.", refs: ["ods-b6"] }] },
  { id: "thiazides", name: "Water tablets: thiazides", examples: "bendroflumethiazide, hydrochlorothiazide, indapamide", notes: [
    { with: ["calcium"], text: "The NHS lists calcium supplements as not mixing well with indapamide.", refs: ["nhs-indapamide"] },
    { with: ["vitamin-d", "calcium"], text: "Together they can raise calcium in the blood too far. The NHS says to tell your doctor if you take either.", refs: ["ods-d", "nhs-bendro"] },
    { with: ["zinc", "magnesium"], text: "The body can lose more zinc and magnesium.", refs: ["ods-zinc", "ods-magnesium"] }] },
  { id: "loop", name: "Water tablets: furosemide, bumetanide", notes: [
    { with: ["magnesium"], text: "Long use can lower magnesium.", refs: ["ods-magnesium"] }] },
  { id: "sparing", name: "Water tablets: amiloride, spironolactone", notes: [
    { with: ["magnesium"], text: "The body holds on to more magnesium.", refs: ["ods-magnesium"] }] },
];
