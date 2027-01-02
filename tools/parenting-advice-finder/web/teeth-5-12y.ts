// Teeth, 5–12 years (fifth to 13th birthday): what public health and professional bodies advise parents about
// losing baby teeth, brushing and flossing, toothpaste, food and drinks, the dentist, sport and tooth injuries, and
// when to get help.
// First pass, 13 Dec 2026, by Claude (Opus 5.5, high effort), under the owner's delegation of judgement calls (13 Dec
// 2026). Second pass (late pages), 13 Dec 2026: the five pages saved after the first pass (1177, AEP, KidsHealth NZ,
// two HPB) added. Independent check by a separate session (Opus 5.5, 13 Dec 2026;
// checks/teeth-5-12y-independent-check.md), applied the same day:
//  F1 applied: three copies filed for 3-5 years count (HSE and 1177 brushing pages, no age; Raising Children Network
//     tooth decay, 0-18 years; lead's call 12). B6 and B8 now hold for the whole band; H1 widely agreed.
//  F2 applied: T12 notes 1177's view that an electric toothbrush removes more bacteria.
//  F3 applied as the lead decided: T3 is worded by what the 5-12 bodies say ("a fluoride toothpaste of regular
//     strength"; NHS, HSE, Raising Children Network, HPB; whole band); the 3-5 years files are unchanged.
//  F4 applied: N4 says the last baby teeth are usually lost by about 12; the NHS's 11 to 14 is in its note.
//  F5 applied: V5 says what sealants do; "ask your dentist" is in the NHS and Raising Children Network details.
//  F6 applied: new point H3 (worried about the teeth: see a dentist). F7 applied: B3 ticks RCN 5-8's own line.
//  F8 applied: the AAP's first-tooth line is left out of T1 (judgement call 2). F9 applied: better HPB quotes on N9,
//     N7, H2. F10 applied: H4 no longer joins the CPS's trigger to the point. F11 applied: N3 reworded.
//  F12 applied in part: new V3 (be positive about the dentist), T11 (a mild toothpaste), H7 (unwell with a tooth
//     problem, safety); setting an example (B12) not added (close but not the same claim).
//  F13 applied: judgement call 12 corrected. F14 not applied: a page not saved (open for the owner).
// On the 5–12 years page (web/age-5-12y.ts). Every tick was matched by program to the owner's copy; the exact words are in the project file
// parenting/5-12y/teeth-5-12y-first-pass-quotes.md. This file is generated:
// change parenting/5-12y/scripts/build_teeth.py and teeth_ev.py (project files), not this file.
// Age rule for this band (brief, 13 Dec 2026): a page counts if its range covers all of 5–12, starts inside the band
// and runs to the 13th birthday or later, or lies wholly inside it; not if it starts before the fifth birthday and
// ends inside the band. "a to b years" = [12a, 12(b+1)) months. A page with no age counts as "no age given"; a section
// with its own age heading takes that heading's range. Safeguard for wide bands (owner's decision, 6 Dec 2026):
// SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Calls (for ../DECISIONS.md; detail in the quotes file): the NHS's "3 to 6 years" and "7 and over" sections are read
// as (36, 84) and (84, 216); the CPS's "For all ages" tips as no age given; the AAP's young-children oral health page
// as no age given; Brazil's handbook teeth section takes the book's range (birth to 9) and does not count; KidsHealth
// NZ's "5 to 18 years" page is (60, 228) and counts by its own sentences only; the AEP's, 1177's and the two new HPB
// pages give no age; the HSE's teeth page gives no age and Raising Children Network's tooth decay page is 0-18 years.
// S1, M1 (mouthguards), I1 (a knocked-out adult tooth) and H7 (unwell with a tooth problem) are safety-related. No "Bodies differ"
// point; B6 notes the AEP's different brushing strokes.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "AEP" | "1177"
  | "HPB" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-childrens-teeth"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-childs-teeth"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-oral-health-policy", "aap-safety-8-years", "aap-safety-10-years"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-healthy-teeth"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-dental-care-5-8", "rcn-dental-care-9-11", "rcn-school-age-sleep", "rcn-tooth-decay"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-cepillado-dientes"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-friska-tander", "se-1177-borsta-tander"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-baby-teeth-falling-out", "hpb-prevent-tooth-decay", "hpb-smile-for-life"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-teeth-5-to-18"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["AEP", "1177"];

export type Section = "normal" | "brushing" | "toothpaste" | "food" | "dentist" | "injuries" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/5-12y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N1", "section": "normal", "text": "The first adult back teeth (molars) usually come through at about 6.", "says": {"NHS": ["nhs-childrens-teeth"], "HPB": ["hpb-baby-teeth-falling-out"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"NHS": "no age given", "HPB": "no age given"}, "detail": {"NHS": "At about 6 or 7.", "HPB": "They come in without any baby teeth being lost.", "KH": "Between 6 and 7, at the back of the mouth. They don't replace baby teeth."}},
  {"id": "N2", "section": "normal", "text": "Children usually start to lose their baby teeth at about 6.", "says": {"CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-5-8"], "HPB": ["hpb-baby-teeth-falling-out", "hpb-smile-for-life"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"CPS": "no age given", "RCN": "5-8 years", "HPB": "no age given"}, "detail": {"CPS": "At around 5 or 6.", "HPB": "Some children lose their first baby tooth at 5, others not until 7."}},
  {"id": "N9", "section": "normal", "text": "Baby teeth usually fall out by themselves.", "says": {"HPB": ["hpb-baby-teeth-falling-out"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"HPB": "no age given"}, "detail": {"HPB": "There is usually no need to pull out a loose baby tooth."}},
  {"id": "N3", "section": "normal", "text": "Most children have a mix of baby teeth and adult teeth from about 6 until about 12 (agreed for 5 to 11 years).", "says": {"RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"], "HPB": ["hpb-baby-teeth-falling-out"]}, "range": {"RCN": "5-8 years; 9-11 years", "HPB": "no age given"}},
  {"id": "N4", "section": "normal", "text": "Children usually lose their last baby teeth by about 12.", "says": {"RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"], "HPB": ["hpb-baby-teeth-falling-out"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"RCN": "5-8 years; 9-11 years", "HPB": "no age given"}, "detail": {"RCN": "Most children have all their adult teeth, apart from the wisdom teeth, by about 12.", "HPB": "All the baby teeth should have fallen out by the time your child turns 12.", "KH": "Baby teeth keep falling out until about 12."}, "note": "The NHS says the last adult teeth come through between 11 and 14."},
  {"id": "N6", "section": "normal", "text": "Baby teeth matter even though they fall out: they help your child eat and speak, and guide the adult teeth into place.", "says": {"CPS": ["cps-healthy-teeth"], "HPB": ["hpb-baby-teeth-falling-out", "hpb-smile-for-life"]}, "range": {"CPS": "no age given", "HPB": "no age given"}, "detail": {"CPS": "It's important to care for them well.", "HPB": "They keep the space for the adult teeth. Losing them early to decay can let the adult teeth come through out of line."}},
  {"id": "N7", "section": "normal", "text": "Chewing can be harder while teeth are loose or missing (agreed for 5 to 11 years).", "says": {"RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"], "HPB": ["hpb-baby-teeth-falling-out"]}, "range": {"RCN": "5-8 years; 9-11 years", "HPB": "no age given"}, "detail": {"RCN": "Your child still needs to eat healthy foods.", "HPB": "Offer smaller, bite-sized pieces or softer foods."}},
  {"id": "B1", "section": "brushing", "text": "Make sure your child brushes their teeth twice a day.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11", "rcn-tooth-decay"], "1177": ["se-1177-borsta-tander"], "HPB": ["hpb-baby-teeth-falling-out", "hpb-prevent-tooth-decay", "hpb-smile-for-life"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"HSE": "no age given", "1177": "no age given", "HPB": "no age given"}, "detail": {"RCN": "Morning and night."}},
  {"id": "B2", "section": "brushing", "text": "Brush last thing at night, before bed.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "AAP": ["aap-oral-health-policy"], "1177": ["se-1177-borsta-tander"], "HPB": ["hpb-smile-for-life"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"HSE": "no age given", "AAP": "no age given", "1177": "no age given", "HPB": "no age given"}, "detail": {"NHS": "And at least once more in the day.", "HSE": "For example, after breakfast and before bed.", "AAP": "The toothbrush should be the last thing to touch the teeth every night.", "1177": "After breakfast and before bed."}},
  {"id": "B3", "section": "brushing", "text": "Brush for about 2 minutes.", "says": {"NHS": ["nhs-childrens-teeth"], "RCN": ["rcn-dental-care-9-11", "rcn-dental-care-5-8"], "HPB": ["hpb-prevent-tooth-decay"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"RCN": "5-8 years; 9-11 years", "HPB": "no age given"}},
  {"id": "B5", "section": "brushing", "text": "Help or watch over your child's brushing until they can do it properly on their own.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "AAP": ["aap-oral-health-policy"], "RCN": ["rcn-dental-care-5-8"], "AEP": ["aep-cepillado-dientes"], "1177": ["se-1177-borsta-tander"], "HPB": ["hpb-smile-for-life"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"HSE": "no age given", "AAP": "no age given", "RCN": "5-8 years", "AEP": "no age given", "1177": "no age given", "HPB": "no age given"}, "detail": {"NHS": "From 7, children should be able to brush their own teeth, but it's still a good idea to watch that they brush properly and for about 2 minutes.", "HSE": "Until at least 7. When your child first brushes on their own, check on them every day.", "AAP": "Usually until about 10.", "RCN": "Until at least 8. By 9 to 11, your child probably doesn't need your help, but may need reminding of the steps.", "AEP": "Adults should do the brushing until about 6. After that, it does no harm to supervise.", "1177": "An adult needs to help until about 10 to 12, sometimes longer.", "HPB": "Supervise until your child can brush thoroughly on their own, roughly until 7 to 9.", "KH": "Children can start brushing their own teeth at around 8. Help them until then."}},
  {"id": "B6", "section": "brushing", "text": "Brush in small circles.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"]}, "range": {"NHS": "no age given", "HSE": "no age given", "RCN": "5-8 years; 9-11 years"}, "detail": {"HSE": "Gentle circles, one tooth at a time.", "RCN": "Small, gentle circles with a manual toothbrush."}, "note": "The Spanish Paediatric Association describes other strokes: from the gum towards the edge of the tooth, or short back-and-forth strokes along the gumline, which children learn more easily."},
  {"id": "B7", "section": "brushing", "text": "Brush the inner and outer sides of the teeth, and along the gums.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"], "AEP": ["aep-cepillado-dientes"], "1177": ["se-1177-borsta-tander"], "HPB": ["hpb-smile-for-life"]}, "range": {"NHS": "no age given", "HSE": "no age given", "RCN": "5-8 years; 9-11 years", "AEP": "no age given", "1177": "no age given", "HPB": "no age given"}, "detail": {"RCN": "And the chewing surfaces.", "HPB": "And the chewing surfaces, going round them in order."}},
  {"id": "B8m", "section": "brushing", "text": "Brushing in front of a mirror can help (agreed for 5 to 8 years).", "says": {"NHS": ["nhs-childrens-teeth"], "RCN": ["rcn-dental-care-5-8"]}, "range": {"NHS": "no age given", "RCN": "5-8 years"}, "detail": {"NHS": "So your child can see where the brush is cleaning.", "RCN": "So you can see into your child's mouth."}},
  {"id": "B8", "section": "brushing", "text": "When you brush your child's teeth, stand or sit behind them.", "says": {"HSE": ["hse-childs-teeth"], "RCN": ["rcn-dental-care-5-8"], "AEP": ["aep-cepillado-dientes"]}, "range": {"HSE": "no age given", "RCN": "5-8 years", "AEP": "no age given"}, "detail": {"HSE": "And gently hold their chin.", "RCN": "So your child feels secure.", "AEP": "With their head resting against you."}},
  {"id": "B10", "section": "brushing", "text": "Brush the tongue too (agreed for 5 to 11 years).", "says": {"RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"], "AEP": ["aep-cepillado-dientes"]}, "range": {"RCN": "5-8 years; 9-11 years", "AEP": "no age given"}, "detail": {"RCN": "Gently."}},
  {"id": "B14", "section": "brushing", "text": "Clean between the teeth with dental floss once a day.", "says": {"RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"], "AEP": ["aep-cepillado-dientes"], "HPB": ["hpb-prevent-tooth-decay", "hpb-smile-for-life"]}, "range": {"RCN": "5-8 years; 9-11 years", "AEP": "no age given", "HPB": "no age given"}, "detail": {"RCN": "Once the teeth sit tightly against each other, with waxed floss. At 9 to 11, your child may still need your help.", "AEP": "From when the teeth touch each other. It can take some years to master.", "HPB": "Young children can't floss well on their own: help them."}},
  {"id": "B9", "section": "brushing", "text": "Keep brushing as usual while teeth are loose or have just come out (agreed for 5 to 11 years).", "says": {"RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"], "HPB": ["hpb-baby-teeth-falling-out"]}, "range": {"RCN": "5-8 years; 9-11 years", "HPB": "no age given"}, "detail": {"RCN": "Take extra care around loose teeth or sore areas.", "HPB": "Regular brushing can help a loose tooth come out with little pain or bleeding."}},
  {"id": "S1", "section": "brushing", "text": "Don't let your child run around with a toothbrush in their mouth: they could have an accident and hurt themselves.", "says": {"NHS": ["nhs-childrens-teeth"]}, "safety": true, "range": {"NHS": "no age given"}},
  {"id": "T1", "section": "toothpaste", "text": "Use a fluoride toothpaste.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"], "AEP": ["aep-cepillado-dientes"], "1177": ["se-1177-borsta-tander"], "HPB": ["hpb-prevent-tooth-decay", "hpb-smile-for-life"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"NHS": "no age given", "HSE": "no age given", "RCN": "5-8 years; 9-11 years", "AEP": "no age given", "1177": "no age given", "HPB": "no age given"}},
  {"id": "T2", "section": "toothpaste", "text": "Use a pea-sized amount of toothpaste.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "AAP": ["aap-oral-health-policy"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"], "HPB": ["hpb-prevent-tooth-decay", "hpb-smile-for-life"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"NHS": "3 to 6 years", "HSE": "no age given", "RCN": "5-8 years; 9-11 years", "KH": "from 6 (its own line)"}, "detail": {"KH": "From 6. Half a pea before that."}},
  {"id": "T3", "section": "toothpaste", "text": "Use a fluoride toothpaste of regular strength.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"], "HPB": ["hpb-prevent-tooth-decay", "hpb-smile-for-life"]}, "range": {"HSE": "no age given", "RCN": "from 6 (its own line); 9-11 years", "HPB": "no age given"}, "detail": {"NHS": "From 3 to 6, a children's toothpaste with 1,000 to 1,500 ppm fluoride. From 7, 1,350 to 1,500 ppm. Check the box.", "HSE": "Regular adult-strength toothpaste.", "RCN": "Regular adult toothpaste, from 6.", "HPB": "Toothpaste with at least 1,000 ppm fluoride prevents tooth decay."}},
  {"id": "T5", "section": "toothpaste", "text": "Spit out the toothpaste after brushing.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "AAP": ["aap-oral-health-policy"], "RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"HSE": "no age given", "RCN": "5-8 years; 9-11 years"}},
  {"id": "T4", "section": "toothpaste", "text": "Don't rinse with water after brushing: the fluoride left on the teeth keeps protecting them.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "AAP": ["aap-oral-health-policy"], "RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"], "1177": ["se-1177-borsta-tander"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"HSE": "no age given", "RCN": "5-8 years; 9-11 years", "1177": "no age given"}},
  {"id": "T11", "section": "toothpaste", "text": "Choose a toothpaste with a mild flavour.", "says": {"HSE": ["hse-childs-teeth"], "1177": ["se-1177-borsta-tander"]}, "range": {"HSE": "no age given", "1177": "no age given"}, "detail": {"HSE": "If your child resists brushing, check the flavour isn't too strong or too minty."}},
  {"id": "T7", "section": "toothpaste", "text": "Use a toothbrush with a small head and soft bristles.", "says": {"NHS": ["nhs-childrens-teeth"], "RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"], "1177": ["se-1177-borsta-tander"], "HPB": ["hpb-smile-for-life"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"NHS": "no age given", "RCN": "5-8 years; 9-11 years", "1177": "no age given", "HPB": "no age given"}},
  {"id": "T12", "section": "toothpaste", "text": "Electric and manual toothbrushes both clean well, if they are used properly.", "says": {"RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"], "AEP": ["aep-cepillado-dientes"], "HPB": ["hpb-smile-for-life"]}, "range": {"RCN": "5-8 years; 9-11 years", "AEP": "no age given", "HPB": "no age given"}, "detail": {"AEP": "It isn't clearly shown which cleans better.", "HPB": "Putting the bristles right at the gumline matters most, whichever you use."}, "note": "1177 says an electric toothbrush removes more bacteria than a manual one, but needs a different way of brushing."},
  {"id": "T8", "section": "toothpaste", "text": "Replace the toothbrush every few months, or sooner when the bristles are worn.", "says": {"CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"], "AEP": ["aep-cepillado-dientes"], "HPB": ["hpb-smile-for-life"]}, "range": {"CPS": "no age given", "RCN": "5-8 years; 9-11 years", "AEP": "no age given", "HPB": "no age given"}, "detail": {"RCN": "Every 3 to 4 months.", "AEP": "Every 2 to 3 months.", "HPB": "Every 3 to 4 months."}},
  {"id": "T10", "section": "toothpaste", "text": "After brushing, rinse the toothbrush and let it dry in the air (agreed for 5 to 11 years).", "says": {"CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"]}, "range": {"CPS": "no age given", "RCN": "5-8 years; 9-11 years"}, "detail": {"CPS": "Without touching other toothbrushes.", "RCN": "Upright, in an open container."}},
  {"id": "T9", "section": "toothpaste", "text": "If your tap water has little or no fluoride, ask a doctor or dentist whether your child needs fluoride drops or tablets.", "says": {"AAP": ["aap-oral-health-policy"], "CPS": ["cps-healthy-teeth"]}, "range": {"AAP": "no age given", "CPS": "no age given"}, "detail": {"CPS": "Most children don't need fluoride supplements."}},
  {"id": "F1", "section": "food", "text": "Keep sugary foods and drinks to a minimum, to protect your child's teeth.", "says": {"HSE": ["hse-childs-teeth"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11", "rcn-tooth-decay"], "1177": ["se-1177-friska-tander"], "HPB": ["hpb-prevent-tooth-decay"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"HSE": "no age given", "CPS": "no age given", "1177": "no age given", "HPB": "no age given"}, "detail": {"HSE": "Keep sugary food and drinks to mealtimes.", "CPS": "Avoid sweets, dried fruit (including raisins), sugary drinks and juice.", "1177": "Avoid sugary food, and drinks with sugar such as squash, fizzy drinks and sweetened tea.", "KH": "Don't give drinks with natural or added sugar, such as fruit juice, cordial, fizzy drinks and flavoured milk."}},
  {"id": "F2", "section": "food", "text": "Keep to regular meals and a few snacks a day, so your child's teeth get a rest in between.", "says": {"RCN": ["rcn-tooth-decay"], "1177": ["se-1177-friska-tander"], "HPB": ["hpb-prevent-tooth-decay"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"1177": "no age given", "HPB": "no age given"}, "detail": {"RCN": "Leave 1½ to 2 hours between meals and snacks.", "1177": "Breakfast, lunch and dinner, and 1 to 3 snacks. Avoid nibbling to pass the time or for comfort.", "HPB": "3 main meals and 2 snacks a day.", "KH": "Limit snacks to 2 to 3 times a day."}},
  {"id": "F7", "section": "food", "text": "Water is the best drink for your child's teeth.", "says": {"HSE": ["hse-childs-teeth"], "RCN": ["rcn-tooth-decay"], "1177": ["se-1177-friska-tander"], "HPB": ["hpb-prevent-tooth-decay"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"HSE": "no age given", "1177": "no age given", "HPB": "no age given"}, "detail": {"HSE": "Milk or plain water.", "RCN": "Tap water when your child is thirsty, rather than juice, cordial or soft drinks.", "1177": "Milk or water with meals.", "HPB": "Water instead of juice or fizzy drinks.", "KH": "Water and plain milk."}},
  {"id": "V1", "section": "dentist", "text": "Take your child for regular dental check-ups.", "says": {"NHS": ["nhs-childrens-teeth"], "HSE": ["hse-childs-teeth"], "AAP": ["aap-oral-health-policy"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11", "rcn-tooth-decay"], "HPB": ["hpb-prevent-tooth-decay"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "HPB": "no age given"}, "detail": {"NHS": "As often as the dentist advises.", "CPS": "Every 6 months, unless your dental professional suggests otherwise.", "RCN": "Even if their teeth seem healthy. Dentists usually recommend every 6 to 12 months: ask yours."}},
  {"id": "V3", "section": "dentist", "text": "Be positive about going to the dentist.", "says": {"NHS": ["nhs-childrens-teeth"], "RCN": ["rcn-tooth-decay"]}, "range": {"NHS": "no age given"}, "detail": {"NHS": "Make the trip fun. This stops your child worrying about future visits."}},
  {"id": "V5", "section": "dentist", "text": "Sealants on the chewing surfaces of the back teeth help protect them from decay.", "says": {"NHS": ["nhs-childrens-teeth"], "RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"], "HPB": ["hpb-smile-for-life"]}, "range": {"NHS": "no age given", "RCN": "5-8 years; 9-11 years", "HPB": "no age given"}, "detail": {"NHS": "Ask your dentist about them. They can be done once the adult back teeth start coming through (usually at about 6 or 7), and again when the rest come through, between 11 and 14. They last up to 4 years.", "RCN": "Ask your dentist about them.", "HPB": "A worn sealant can be repaired or replaced."}},
  {"id": "M1", "section": "injuries", "text": "Have your child wear a mouthguard for contact sports, to protect their teeth.", "says": {"AAP": ["aap-safety-8-years", "aap-safety-10-years"], "KH": ["kidshealth-teeth-5-to-18"]}, "safety": true, "range": {"AAP": "8 years; 10 years"}, "detail": {"AAP": "Among the protective equipment made for the sport (its pages for 8 and 10 years).", "KH": "It protects the teeth and gums."}},
  {"id": "I1", "section": "injuries", "text": "If an adult tooth is knocked out, take your child and the tooth to a dentist as soon as possible.", "says": {"KH": ["kidshealth-teeth-5-to-18"]}, "safety": true, "detail": {"KH": "Put the tooth back in its socket if you can. If you can't, keep it moist in your child's mouth next to the cheek, or in a cup of milk. The dentist may be able to save it."}},
  {"id": "H1", "section": "help", "text": "White spots on the teeth can be an early sign of tooth decay.", "says": {"AAP": ["aap-oral-health-policy"], "CPS": ["cps-healthy-teeth"], "RCN": ["rcn-tooth-decay"]}, "range": {"AAP": "no age given", "CPS": "no age given"}, "detail": {"AAP": "Tan, brown or black spots, or holes, are a sign that the tooth is decaying.", "CPS": "White spots can also be harmless (fluorosis): a dentist needs to look to know for sure.", "RCN": "The first sign is a dull, white band along the gumline."}},
  {"id": "H2", "section": "help", "text": "If an adult tooth has come through and the baby tooth hasn't fallen out, see a dentist.", "says": {"RCN": ["rcn-dental-care-5-8", "rcn-dental-care-9-11"], "HPB": ["hpb-baby-teeth-falling-out"], "KH": ["kidshealth-teeth-5-to-18"]}, "range": {"RCN": "5-8 years; 9-11 years", "HPB": "no age given"}, "detail": {"RCN": "If the baby tooth hasn't fallen out within 2 to 3 months.", "HPB": "When the adult tooth is fully through but the baby tooth is still firm, the dentist may suggest taking it out.", "KH": "Encourage your child to wiggle the baby tooth. Contact your oral health service if it takes more than 2 months to come out, or if it hurts."}},
  {"id": "H3", "section": "help", "text": "If you're worried about your child's teeth, see a dentist.", "says": {"RCN": ["rcn-dental-care-5-8", "rcn-tooth-decay"], "HPB": ["hpb-baby-teeth-falling-out"]}, "range": {"HPB": "no age given"}, "detail": {"HPB": "Or raise it at the next check-up."}},
  {"id": "H4", "section": "help", "text": "If your child still sucks their thumb, talk to a dentist (agreed for 5 to 11 years).", "says": {"CPS": ["cps-healthy-teeth"], "RCN": ["rcn-school-age-sleep"]}, "range": {"CPS": "no age given", "RCN": "5-11 years"}, "detail": {"CPS": "As the adult teeth start to come through. Or your doctor.", "RCN": "Thumb-sucking can cause dental problems after about age 5."}},
  {"id": "H7", "section": "help", "text": "If your child seems generally unwell, for example with a fever or a swollen face, and you think a tooth problem may be the cause, see a dentist or GP, or go to a hospital emergency department straight away.", "says": {"RCN": ["rcn-tooth-decay"]}, "safety": true},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Baby teeth and adult teeth", intro: "What bodies describe as usual between the fifth and 13th birthdays. Ages are given where bodies agree for only part of that time." },
  { id: "brushing", theme: "teeth", title: "Brushing and flossing" },
  { id: "toothpaste", theme: "teeth", title: "Toothpaste and toothbrushes" },
  { id: "food", theme: "teeth", title: "Food and drinks" },
  { id: "dentist", theme: "teeth", title: "The dentist" },
  { id: "injuries", theme: "teeth", title: "Sport and tooth injuries" },
  { id: "help", theme: "help", title: "Teeth" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 5–12 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "teeth", title: "Teeth", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [60, 156];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N1": {"NHS": [null], "HPB": [null], "KH": [[60, 228]]},
  "N2": {"CPS": [null], "RCN": [[60, 108]], "HPB": [null], "KH": [[60, 228]]},
  "N9": {"HPB": [null], "KH": [[60, 228]]},
  "N3": {"RCN": [[60, 108], [108, 144]], "HPB": [null]},
  "N4": {"RCN": [[60, 108], [108, 144]], "HPB": [null], "KH": [[60, 228]]},
  "N6": {"CPS": [null], "HPB": [null]},
  "N7": {"RCN": [[60, 108], [108, 144]], "HPB": [null]},
  "B1": {"NHS": [[36, 84], [84, 216]], "HSE": [null], "RCN": [[0, 216], [60, 108], [108, 144]], "1177": [null], "HPB": [null], "KH": [[60, 228]]},
  "B2": {"NHS": [[36, 84], [84, 216]], "HSE": [null], "AAP": [null], "1177": [null], "HPB": [null], "KH": [[60, 228]]},
  "B3": {"NHS": [[36, 84], [84, 216]], "RCN": [[60, 108], [108, 144]], "HPB": [null], "KH": [[60, 228]]},
  "B5": {"NHS": [[36, 84], [84, 216]], "HSE": [null], "AAP": [null], "RCN": [[60, 108]], "AEP": [null], "1177": [null], "HPB": [null], "KH": [[60, 228]]},
  "B6": {"NHS": [null], "HSE": [null], "RCN": [[60, 108], [108, 144]]},
  "B7": {"NHS": [null], "HSE": [null], "RCN": [[60, 108], [108, 144]], "AEP": [null], "1177": [null], "HPB": [null]},
  "B8m": {"NHS": [null], "RCN": [[60, 108]]},
  "B8": {"HSE": [null], "RCN": [[60, 108]], "AEP": [null]},
  "B10": {"RCN": [[60, 108], [108, 144]], "AEP": [null]},
  "B14": {"RCN": [[60, 108], [108, 144]], "AEP": [null], "HPB": [null]},
  "B9": {"RCN": [[60, 108], [108, 144]], "HPB": [null]},
  "S1": {"NHS": [null]},
  "T1": {"NHS": [null], "HSE": [null], "CPS": [[36, 216]], "RCN": [[60, 108], [108, 144]], "AEP": [null], "1177": [null], "HPB": [null], "KH": [[60, 228]]},
  "T2": {"NHS": [[36, 84]], "HSE": [null], "AAP": [[36, 216]], "CPS": [[36, 216]], "RCN": [[60, 108], [108, 144]], "HPB": [[36, 216]], "KH": [[72, 228]]},
  "T3": {"NHS": [[36, 84], [84, 216]], "HSE": [null], "RCN": [[72, 108], [108, 144]], "HPB": [null]},
  "T5": {"NHS": [[36, 84], [84, 216]], "HSE": [null], "AAP": [[36, 216]], "RCN": [[60, 108], [108, 144]], "KH": [[60, 228]]},
  "T4": {"NHS": [[36, 84], [84, 216]], "HSE": [null], "AAP": [[36, 216]], "RCN": [[60, 108], [108, 144]], "1177": [null], "KH": [[60, 228]]},
  "T11": {"HSE": [null], "1177": [null]},
  "T7": {"NHS": [null], "RCN": [[60, 108], [108, 144]], "1177": [null], "HPB": [null], "KH": [[60, 228]]},
  "T12": {"RCN": [[60, 108], [108, 144]], "AEP": [null], "HPB": [null]},
  "T8": {"CPS": [null], "RCN": [[60, 108], [108, 144]], "AEP": [null], "HPB": [null]},
  "T10": {"CPS": [null], "RCN": [[60, 108], [108, 144]]},
  "T9": {"AAP": [null], "CPS": [null]},
  "F1": {"HSE": [null], "CPS": [null], "RCN": [[0, 216], [60, 108], [108, 144]], "1177": [null], "HPB": [null], "KH": [[60, 228]]},
  "F2": {"RCN": [[0, 216]], "1177": [null], "HPB": [null], "KH": [[60, 228]]},
  "F7": {"HSE": [null], "RCN": [[0, 216]], "1177": [null], "HPB": [null], "KH": [[60, 228]]},
  "V1": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[0, 216], [60, 108], [108, 144]], "HPB": [null], "KH": [[60, 228]]},
  "V3": {"NHS": [null], "RCN": [[0, 216]]},
  "V5": {"NHS": [null], "RCN": [[60, 108], [108, 144]], "HPB": [null]},
  "M1": {"AAP": [[96, 108], [120, 132]], "KH": [[60, 228]]},
  "I1": {"KH": [[60, 228]]},
  "H1": {"AAP": [null], "CPS": [null], "RCN": [[0, 216]]},
  "H2": {"RCN": [[60, 108], [108, 144]], "HPB": [null], "KH": [[60, 228]]},
  "H3": {"RCN": [[0, 216], [60, 108]], "HPB": [null]},
  "H4": {"CPS": [null], "RCN": [[60, 144]]},
  "H7": {"RCN": [[0, 216]]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [

];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {

};
// Points whose agreement holds for only part of 3 to 5 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"N3": {"from": 60, "to": 144, "words": "(agreed for 5 to 11 years)"}, "N7": {"from": 60, "to": 144, "words": "(agreed for 5 to 11 years)"}, "B8m": {"from": 60, "to": 108, "words": "(agreed for 5 to 8 years)"}, "B10": {"from": 60, "to": 144, "words": "(agreed for 5 to 11 years)"}, "B9": {"from": 60, "to": 144, "words": "(agreed for 5 to 11 years)"}, "T10": {"from": 60, "to": 144, "words": "(agreed for 5 to 11 years)"}, "H4": {"from": 60, "to": 144, "words": "(agreed for 5 to 11 years)"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aap-safety-8-years", body: "AAP", flag: "last Updated 4/8/2013: older than 10 years" },
  { ref: "aap-safety-10-years", body: "AAP", flag: "last Updated 4/8/2013: older than 10 years" },
  { ref: "aep-cepillado-dientes", body: "AEP", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 13 Dec 2026; ledger: project files parenting/5-12y/saved-2026-12-13.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
