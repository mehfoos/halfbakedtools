// Eating and body image, 13–17 years (13th to 18th birthday): what public health and professional bodies advise
// parents.
// First pass, 19 Dec 2026, by Claude (Opus 5.5, high effort), on the owner's ask of 19 Dec 2026 ("Eating and body
// image and teeth ... can probably be included"). Independent check (19 Dec 2026, findings
// parenting/13-18y/checks/eating-13-17y-independent-check.md) applied the same day. Every tick was matched by program to
// the owner's copy; the exact words are in the project file parenting/13-18y/eating-13-17y-first-pass-quotes.md. This
// file is generated: change parenting/13-18y/scripts/build_eating.py and eating_ev.py (project files), not this file.
// Scope: food and body image at this age, healthy eating habits (role model, food at home, regular meals, involving
// teens, drinks, energy drinks), family meals, body image, talking about weight, dieting and special diets, and when
// to get help. Which foods and how much are links only; eating disorders are a signpost only (the mental health
// signpost in the behaviour topic). Sections use the themes normal, feeding (shown as "Eating and body image" on this
// page) and help.
// Age rule for this band (brief, 19 Dec 2026): a page counts if its range covers all of 13–17 years, starts inside the
// band and runs to the 18th birthday or later, or lies wholly inside it; not if it starts before 13 and ends before 18.
// A page with no age, or with only words like "teen" or "adolescent", counts as "no age given".
// Safeguard for wide bands (owner's decision, 6 Dec 2026): SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Bodies: the NHS, Ireland's HSE, the American Academy of Pediatrics, the Canadian Paediatric Society, Raising Children
// Network, the Netherlands Youth Institute, the Spanish Association of Paediatrics, Sweden's 1177, Singapore's HPB,
// UNICEF and KidsHealth NZ (its own
// sentences only).
// Calls (for ../DECISIONS.md; detail in the quotes file): UNICEF's body image page (one psychologist) counts as UNICEF;
// the AAP's Fads and Diets (a 2011 book excerpt) counts on its Teen hub and is flagged as older than 10 years; ED1
// (energy drinks) is a safety point (AEP and KidsHealth NZ).
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "NL" | "AEP"
  | "1177" | "HPB" | "UNICEF" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-healthy-weight-children"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-talking-about-weight", "hse-preventing-alcohol-drug-use"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-fads-and-diets", "aap-checkup-13-years", "aap-family-meals", "aap-social-media-body-image", "aap-teen-media-smart-safe"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-dieting-adolescence", "cps-talk-with-your-teen"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-healthy-eating-habits-teens", "rcn-eating-away-from-home", "rcn-body-image-teens", "rcn-family-meals-school-age", "rcn-communicating-teens"] },
  { code: "NL", name: "Netherlands Youth Institute (NJi)", country: "Netherlands", refs: ["nji-gaat-het-goed-met-mijn-puber"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-bebidas-energeticas", "aep-adolescentes-autoimagen-autoestima", "aep-padres-adolescentes-relacion"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["1177-tonaringar-13-18-ar"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-bonding-with-teenager", "hpb-peer-pressure-media", "hpb-developing-healthy-habits-teens"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-teens-body-image", "unicef-weight-concern"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-healthy-eating", "kidshealth-parenting-teens-quality-time"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["NL", "AEP", "1177"];

export type Section = "normal" | "habits" | "meals" | "body" | "weight" | "diets" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/13-18y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "N1", "section": "normal", "text": "Teenagers are still growing, and need enough food to give them the energy and nutrients for it.", "says": {"CPS": ["cps-dieting-adolescence"], "RCN": ["rcn-healthy-eating-habits-teens"], "1177": ["1177-tonaringar-13-18-ar"], "HPB": ["hpb-developing-healthy-habits-teens"], "KH": ["kidshealth-healthy-eating"]}, "range": {"CPS": "no age given", "HPB": "no age given"}, "detail": {"RCN": "As puberty starts, children often feel hungrier and eat more, because of the growth spurt.", "1177": "Many teenagers train a lot and then often need a little extra nourishment."}},
  {"id": "N4", "section": "normal", "text": "It's common for teenagers to be self-conscious about how they look.", "says": {"CPS": ["cps-dieting-adolescence"], "RCN": ["rcn-body-image-teens"], "AEP": ["aep-adolescentes-autoimagen-autoestima"], "HPB": ["hpb-bonding-with-teenager"], "UNICEF": ["unicef-teens-body-image"]}, "range": {"CPS": "no age given", "AEP": "no age given", "HPB": "no age given", "UNICEF": "no age given"}},
  {"id": "N5", "section": "normal", "text": "The body changes of puberty can make teenagers feel unsure about how they look.", "says": {"AAP": ["aap-checkup-13-years"], "RCN": ["rcn-body-image-teens"], "AEP": ["aep-padres-adolescentes-relacion"], "UNICEF": ["unicef-teens-body-image"]}, "range": {"AAP": "13 years (checkup page)", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "N6", "section": "normal", "text": "Social media, advertising and other media shape how teenagers feel about their bodies, often with images that are edited or unrealistic.", "says": {"AAP": ["aap-social-media-body-image", "aap-teen-media-smart-safe"], "CPS": ["cps-dieting-adolescence"], "RCN": ["rcn-body-image-teens"], "NL": ["nji-gaat-het-goed-met-mijn-puber"], "AEP": ["aep-adolescentes-autoimagen-autoestima"], "1177": ["1177-tonaringar-13-18-ar"], "UNICEF": ["unicef-teens-body-image"]}, "range": {"AAP": "no age given", "CPS": "no age given", "AEP": "no age given", "UNICEF": "no age given"}},
  {"id": "N7", "section": "normal", "text": "Boys can worry about their bodies too, often wanting to be more muscular.", "says": {"AAP": ["aap-checkup-13-years"], "RCN": ["rcn-body-image-teens"], "UNICEF": ["unicef-teens-body-image"]}, "range": {"AAP": "13 years (checkup page)", "UNICEF": "no age given"}},
  {"id": "H1", "section": "habits", "text": "Be a role model: let your teen see you eat well.", "says": {"NHS": ["nhs-healthy-weight-children"], "CPS": ["cps-dieting-adolescence"], "RCN": ["rcn-healthy-eating-habits-teens"], "1177": ["1177-tonaringar-13-18-ar"], "UNICEF": ["unicef-weight-concern"], "KH": ["kidshealth-healthy-eating"]}, "range": {"NHS": "no age given", "CPS": "no age given", "UNICEF": "no age given"}},
  {"id": "H2", "section": "habits", "text": "Keep healthy food easy to find at home, and be mindful of the less healthy food you keep.", "says": {"RCN": ["rcn-healthy-eating-habits-teens"], "1177": ["1177-tonaringar-13-18-ar"], "UNICEF": ["unicef-weight-concern"]}, "range": {"UNICEF": "no age given"}, "detail": {"RCN": "Limit unhealthy food options at home; for example, keep a bowl of fruit out and chopped vegetables in the fridge.", "1177": "You are responsible for what there is and what is served at home.", "UNICEF": "Make healthy, filling snacks available, such as fruit, vegetable sticks and plain yoghurt."}},
  {"id": "H3", "section": "habits", "text": "Have regular meals and snacks, rather than grazing through the day.", "says": {"NHS": ["nhs-healthy-weight-children"], "UNICEF": ["unicef-weight-concern"], "KH": ["kidshealth-healthy-eating"]}, "range": {"NHS": "no age given", "UNICEF": "no age given"}},
  {"id": "H4", "section": "habits", "text": "Involve your teen in planning, shopping for and cooking family meals.", "says": {"AAP": ["aap-checkup-13-years", "aap-family-meals"], "RCN": ["rcn-healthy-eating-habits-teens"], "KH": ["kidshealth-healthy-eating", "kidshealth-parenting-teens-quality-time"]}, "range": {"AAP": "no age given"}, "detail": {"AAP": "Teens like making their own choices, so plan meals and snacks together (its page for 13-year-olds).", "RCN": "For example, your teen could plan and prepare one healthy family meal a week."}},
  {"id": "H6", "section": "habits", "text": "Talk with your teen about how eating well helps them now, for example to feel good, concentrate and do well at sport.", "says": {"AAP": ["aap-checkup-13-years"], "RCN": ["rcn-healthy-eating-habits-teens"], "1177": ["1177-tonaringar-13-18-ar"]}, "range": {"AAP": "13 years (checkup page)"}, "detail": {"RCN": "This will probably mean more to your teen than information about longer-term health risks."}},
  {"id": "H7", "section": "habits", "text": "Avoid calling foods \"good\" or \"bad\": aim for balance instead.", "says": {"CPS": ["cps-dieting-adolescence"], "RCN": ["rcn-healthy-eating-habits-teens", "rcn-eating-away-from-home"]}, "range": {"CPS": "no age given"}},
  {"id": "H8", "section": "habits", "text": "Don't ban particular foods completely.", "says": {"RCN": ["rcn-healthy-eating-habits-teens"], "UNICEF": ["unicef-weight-concern"]}, "range": {"UNICEF": "no age given"}, "detail": {"UNICEF": "Discourage ultra-processed foods and drinks, but trying to ban foods completely can backfire and lead to greater cravings."}},
  {"id": "H9", "section": "habits", "text": "Let your teen be guided by their hunger: eat when hungry and stop when full.", "says": {"NHS": ["nhs-healthy-weight-children"], "RCN": ["rcn-healthy-eating-habits-teens", "rcn-eating-away-from-home"], "KH": ["kidshealth-healthy-eating"]}, "range": {"NHS": "no age given"}, "detail": {"NHS": "Don't make them finish everything on the plate or eat more than they want to.", "KH": "Let them decide how much they eat from the food offered."}},
  {"id": "W1", "section": "habits", "text": "Water is the best drink: limit sugary drinks.", "says": {"NHS": ["nhs-healthy-weight-children"], "RCN": ["rcn-eating-away-from-home"], "AEP": ["aep-bebidas-energeticas"], "HPB": ["hpb-developing-healthy-habits-teens"], "UNICEF": ["unicef-weight-concern"], "KH": ["kidshealth-healthy-eating"]}, "range": {"NHS": "no age given", "AEP": "no age given", "HPB": "no age given", "UNICEF": "no age given"}, "detail": {"NHS": "Swap sugary soft drinks, juice and flavoured milks for water, lower-fat milks or sugar-free drinks.", "RCN": "For example soft drinks, juice, shakes and slushies.", "AEP": "Don't buy energy drinks for everyday use at home, and set an example."}},
  {"id": "ED1", "section": "habits", "text": "Energy drinks are best avoided by teenagers.", "says": {"AEP": ["aep-bebidas-energeticas"], "KH": ["kidshealth-healthy-eating"]}, "safety": true, "range": {"AEP": "no age given"}, "detail": {"AEP": "The AEP advises none in childhood and adolescence, and water as the main drink.", "KH": "Don't give them tea, coffee or energy drinks: the caffeine can disrupt sleep."}},
  {"id": "M1", "section": "meals", "text": "Eat together as a family as often as you can.", "says": {"HSE": ["hse-preventing-alcohol-drug-use"], "AAP": ["aap-family-meals"], "CPS": ["cps-dieting-adolescence", "cps-talk-with-your-teen"], "RCN": ["rcn-healthy-eating-habits-teens", "rcn-communicating-teens"], "UNICEF": ["unicef-weight-concern"], "KH": ["kidshealth-healthy-eating", "kidshealth-parenting-teens-quality-time"]}, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "UNICEF": "no age given"}, "detail": {"AAP": "Children who eat with their families at least 3 times a week do better physically, emotionally, socially and at school.", "CPS": "Research shows at least one family meal a day can help keep teens away from risky behaviour.", "KH": "Teens do better when their families eat together at least 5 times a week."}},
  {"id": "M2", "section": "meals", "text": "Family meals don't have to be dinner: breakfast or lunch at the weekend counts too.", "says": {"AAP": ["aap-family-meals"], "KH": ["kidshealth-healthy-eating", "kidshealth-parenting-teens-quality-time"]}, "range": {"AAP": "no age given"}},
  {"id": "M3", "section": "meals", "text": "Use family meals as a time to talk and catch up on each other's day.", "says": {"NHS": ["nhs-healthy-weight-children"], "AAP": ["aap-family-meals"], "CPS": ["cps-talk-with-your-teen"], "RCN": ["rcn-healthy-eating-habits-teens", "rcn-family-meals-school-age"], "KH": ["kidshealth-healthy-eating", "kidshealth-parenting-teens-quality-time"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "M5", "section": "meals", "text": "Keep mealtimes relaxed and enjoyable: avoid lectures, criticism and touchy subjects at the table.", "says": {"AAP": ["aap-family-meals"], "RCN": ["rcn-family-meals-school-age"], "KH": ["kidshealth-healthy-eating", "kidshealth-parenting-teens-quality-time"]}, "range": {"AAP": "no age given"}},
  {"id": "B9", "section": "body", "text": "Listen to your teen's worries about their body, and take them seriously.", "says": {"HSE": ["hse-talking-about-weight"], "RCN": ["rcn-body-image-teens"], "AEP": ["aep-adolescentes-autoimagen-autoestima"], "UNICEF": ["unicef-teens-body-image", "unicef-weight-concern"]}, "range": {"HSE": "no age given", "AEP": "no age given", "UNICEF": "no age given"}, "detail": {"HSE": "If your child talks about their weight, respond in a positive and caring way.", "UNICEF": "If they say something negative about their weight, try to find out what's behind it, and don't dismiss or downplay their worries."}},
  {"id": "B10", "section": "body", "text": "Reassure your teen that the changes of puberty are normal.", "says": {"RCN": ["rcn-body-image-teens"], "HPB": ["hpb-bonding-with-teenager"]}, "range": {"HPB": "no age given"}},
  {"id": "B1", "section": "body", "text": "Praise your teen for who they are and what they do, not for how they look.", "says": {"HSE": ["hse-talking-about-weight"], "CPS": ["cps-dieting-adolescence"], "RCN": ["rcn-body-image-teens"], "UNICEF": ["unicef-teens-body-image", "unicef-weight-concern"]}, "range": {"HSE": "no age given", "CPS": "no age given", "UNICEF": "no age given"}, "detail": {"HSE": "For example being kind, being a good friend or doing well at school.", "RCN": "For example their sense of humour, effort at school or helpfulness."}},
  {"id": "B2", "section": "body", "text": "Avoid commenting on your teen's weight or shape.", "says": {"CPS": ["cps-dieting-adolescence"], "HPB": ["hpb-bonding-with-teenager"], "UNICEF": ["unicef-teens-body-image"]}, "range": {"CPS": "no age given", "HPB": "no age given", "UNICEF": "no age given"}, "detail": {"HPB": "Be sensitive in what you say about your teen's body image and clothes."}},
  {"id": "B3", "section": "body", "text": "Be a positive role model: don't criticise your own body or other people's.", "says": {"CPS": ["cps-dieting-adolescence"], "RCN": ["rcn-body-image-teens"], "UNICEF": ["unicef-teens-body-image", "unicef-weight-concern"]}, "range": {"CPS": "no age given", "UNICEF": "no age given"}},
  {"id": "B8", "section": "body", "text": "Focus on what your teen's body can do, rather than how it looks.", "says": {"RCN": ["rcn-body-image-teens"], "UNICEF": ["unicef-teens-body-image"]}, "range": {"UNICEF": "no age given"}, "detail": {"RCN": "For example, \"Wow, you hit that ball a long way\", rather than a comment on their muscles.", "UNICEF": "Encourage them to enjoy being active for how it makes them feel, not for how it might change their appearance."}},
  {"id": "B11", "section": "body", "text": "Help your teen see that bodies come in all shapes and sizes.", "says": {"HSE": ["hse-talking-about-weight"], "CPS": ["cps-dieting-adolescence"], "UNICEF": ["unicef-teens-body-image"]}, "range": {"HSE": "no age given", "CPS": "no age given", "UNICEF": "no age given"}},
  {"id": "B6", "section": "body", "text": "Talk with your teen about the bodies they see online and in the media: many images are edited and unrealistic.", "says": {"AAP": ["aap-social-media-body-image"], "RCN": ["rcn-body-image-teens"], "HPB": ["hpb-peer-pressure-media"], "UNICEF": ["unicef-teens-body-image"]}, "range": {"AAP": "no age given", "HPB": "no age given", "UNICEF": "no age given"}, "detail": {"UNICEF": "Help them find accounts to follow that celebrate diversity, and reset their feed if it keeps showing weight-loss or body-image content."}},
  {"id": "B5", "section": "body", "text": "Make it clear that teasing about weight or looks is not OK in your family.", "says": {"HSE": ["hse-talking-about-weight"], "RCN": ["rcn-body-image-teens"]}, "range": {"HSE": "no age given"}},
  {"id": "T1", "section": "weight", "text": "If you talk about weight, focus on health, without blame or judgement.", "says": {"HSE": ["hse-talking-about-weight"], "UNICEF": ["unicef-weight-concern"]}, "range": {"HSE": "no age given", "UNICEF": "no age given"}},
  {"id": "B4", "section": "weight", "text": "Focus on healthy habits for the whole family, not on weight loss or dieting.", "says": {"HSE": ["hse-talking-about-weight"], "CPS": ["cps-dieting-adolescence"], "RCN": ["rcn-body-image-teens"], "UNICEF": ["unicef-weight-concern"]}, "range": {"HSE": "no age given", "CPS": "no age given", "UNICEF": "no age given"}},
  {"id": "BU1", "section": "weight", "text": "If your teen is being bullied about their weight, make sure the bullying is dealt with.", "says": {"HSE": ["hse-talking-about-weight"], "UNICEF": ["unicef-weight-concern"]}, "range": {"HSE": "no age given", "UNICEF": "no age given"}, "detail": {"HSE": "Deal with the bullying with the school, separately from any talk about weight and health.", "UNICEF": "Confront it directly and as soon as possible."}},
  {"id": "D1", "section": "diets", "text": "Dieting can harm teenagers' health and growth.", "says": {"HSE": ["hse-talking-about-weight"], "CPS": ["cps-dieting-adolescence"], "RCN": ["rcn-healthy-eating-habits-teens"]}, "range": {"HSE": "no age given", "CPS": "no age given"}, "detail": {"CPS": "It is linked to eating disorders, nutritional deficiencies and depression, and often leads to weight gain over time.", "RCN": "Fad or crash diets can leave teens without the nutrients they need for growth and development."}},
  {"id": "D2", "section": "diets", "text": "If your teen wants to diet, talk with them about why, openly and without judging.", "says": {"HSE": ["hse-talking-about-weight"], "CPS": ["cps-dieting-adolescence"]}, "range": {"HSE": "no age given", "CPS": "no age given"}, "detail": {"HSE": "For example: \"I'm interested to hear about what you've found online - can you tell me what it's about?\""}},
  {"id": "D3", "section": "diets", "text": "Before your teen starts a weight-loss or restricted diet, get advice from a doctor or dietitian.", "says": {"AAP": ["aap-fads-and-diets"], "RCN": ["rcn-healthy-eating-habits-teens"]}},
  {"id": "D4", "section": "diets", "text": "A vegetarian or vegan diet needs planning, so your teen still gets all the nutrients they need.", "says": {"AAP": ["aap-fads-and-diets"], "RCN": ["rcn-healthy-eating-habits-teens"], "KH": ["kidshealth-healthy-eating"]}, "detail": {"AAP": "A strict vegan diet needs other sources of some nutrients; ask a doctor or dietitian.", "RCN": "A poorly planned vegetarian diet can lack some nutrients."}},
  {"id": "D5", "section": "diets", "text": "Diet trends and advice online and in marketing can push teenagers towards unhealthy eating and body image.", "says": {"HSE": ["hse-talking-about-weight"], "AAP": ["aap-social-media-body-image"], "UNICEF": ["unicef-teens-body-image"]}, "range": {"HSE": "no age given", "AAP": "no age given", "UNICEF": "no age given"}, "detail": {"HSE": "Most of it is not written by medical professionals."}},
  {"id": "HL0", "section": "help", "text": "If you notice your teen is very worried about their body or eating, start by talking with them about it.", "says": {"RCN": ["rcn-body-image-teens"], "UNICEF": ["unicef-teens-body-image"]}, "range": {"UNICEF": "no age given"}},
  {"id": "HL1", "section": "help", "text": "If you're worried about your teen's eating, weight or body image, talk to your doctor.", "says": {"HSE": ["hse-talking-about-weight"], "AAP": ["aap-social-media-body-image"], "CPS": ["cps-dieting-adolescence"], "RCN": ["rcn-healthy-eating-habits-teens", "rcn-body-image-teens"], "UNICEF": ["unicef-teens-body-image", "unicef-weight-concern"]}, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "UNICEF": "no age given"}, "detail": {"HSE": "Your GP or public health nurse.", "RCN": "Or a dietitian or another health professional."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "normal", theme: "normal", title: "Food and body image at this age", intro: "What bodies describe as usual between the 13th and 18th birthdays." },
  { id: "habits", theme: "feeding", title: "Healthy eating habits", intro: "What and how much to eat are not covered here: the bodies' own pages linked from each point go into food groups and amounts." },
  { id: "meals", theme: "feeding", title: "Family meals" },
  { id: "body", theme: "feeding", title: "Body image" },
  { id: "weight", theme: "feeding", title: "Talking about weight" },
  { id: "diets", theme: "feeding", title: "Dieting and special diets" },
  { id: "help", theme: "help", title: "Eating and body image", intro: "Eating disorders are outside this page's scope: the bodies' own pages are linked from the mental health note at the top of When to get help." },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 13–17 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "eating", title: "Eating and body image", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [156, 216];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "N1": {"CPS": [null], "RCN": [[108, 216]], "1177": [[156, 228]], "HPB": [null], "KH": [[24, 216]]},
  "N4": {"CPS": [null], "RCN": [[108, 216]], "AEP": [null], "HPB": [null], "UNICEF": [null]},
  "N5": {"AAP": [[156, 168]], "RCN": [[108, 216]], "AEP": [null], "UNICEF": [null]},
  "N6": {"AAP": [null], "CPS": [null], "RCN": [[108, 216]], "NL": [[144, 216]], "AEP": [null], "1177": [[156, 228]], "UNICEF": [null]},
  "N7": {"AAP": [[156, 168]], "RCN": [[108, 216]], "UNICEF": [null]},
  "H1": {"NHS": [null], "CPS": [null], "RCN": [[108, 216]], "1177": [[156, 228]], "UNICEF": [null], "KH": [[24, 216]]},
  "H2": {"RCN": [[108, 216]], "1177": [[156, 228]], "UNICEF": [null]},
  "H3": {"NHS": [null], "UNICEF": [null], "KH": [[24, 216]]},
  "H4": {"AAP": [[156, 168], null], "RCN": [[108, 216]], "KH": [[24, 216], [156, 228]]},
  "H6": {"AAP": [[156, 168]], "RCN": [[108, 216]], "1177": [[156, 228]]},
  "H7": {"CPS": [null], "RCN": [[12, 216], [108, 216]]},
  "H8": {"RCN": [[108, 216]], "UNICEF": [null]},
  "H9": {"NHS": [null], "RCN": [[12, 216], [108, 216]], "KH": [[24, 216]]},
  "W1": {"NHS": [null], "RCN": [[12, 216]], "AEP": [null], "HPB": [null], "UNICEF": [null], "KH": [[24, 216]]},
  "ED1": {"AEP": [null], "KH": [[24, 216]]},
  "M1": {"HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[108, 216]], "UNICEF": [null], "KH": [[24, 216], [156, 228]]},
  "M2": {"AAP": [null], "KH": [[24, 216], [156, 228]]},
  "M3": {"NHS": [null], "AAP": [null], "CPS": [null], "RCN": [[24, 216], [108, 216]], "KH": [[24, 216], [156, 228]]},
  "M5": {"AAP": [null], "RCN": [[24, 216]], "KH": [[24, 216], [156, 228]]},
  "B9": {"HSE": [null], "RCN": [[108, 216]], "AEP": [null], "UNICEF": [null]},
  "B10": {"RCN": [[108, 216]], "HPB": [null]},
  "B1": {"HSE": [null], "CPS": [null], "RCN": [[108, 216]], "UNICEF": [null]},
  "B2": {"CPS": [null], "HPB": [null], "UNICEF": [null]},
  "B3": {"CPS": [null], "RCN": [[108, 216]], "UNICEF": [null]},
  "B8": {"RCN": [[108, 216]], "UNICEF": [null]},
  "B11": {"HSE": [null], "CPS": [null], "UNICEF": [null]},
  "B6": {"AAP": [null], "RCN": [[108, 216]], "HPB": [null], "UNICEF": [null]},
  "B5": {"HSE": [null], "RCN": [[108, 216]]},
  "T1": {"HSE": [null], "UNICEF": [null]},
  "B4": {"HSE": [null], "CPS": [null], "RCN": [[108, 216]], "UNICEF": [null]},
  "BU1": {"HSE": [null], "UNICEF": [null]},
  "D1": {"HSE": [null], "CPS": [null], "RCN": [[108, 216]]},
  "D2": {"HSE": [null], "CPS": [null]},
  "D3": {"AAP": [[144, 216]], "RCN": [[108, 216]]},
  "D4": {"AAP": [[144, 216]], "RCN": [[108, 216]], "KH": [[24, 216]]},
  "D5": {"HSE": [null], "AAP": [null], "UNICEF": [null]},
  "HL0": {"RCN": [[108, 216]], "UNICEF": [null]},
  "HL1": {"HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[108, 216]], "UNICEF": [null]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [

];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {

};
// Points whose agreement holds for only part of 3 to 5 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aap-fads-and-diets", body: "AAP", flag: "last Updated 12/7/2011: older than 10 years" },
  { ref: "unicef-teens-body-image", body: "UNICEF", flag: "no date shown" },
  { ref: "unicef-weight-concern", body: "UNICEF", flag: "no date shown" },
  { ref: "aep-bebidas-energeticas", body: "AEP", flag: "no date shown" },
  { ref: "aep-adolescentes-autoimagen-autoestima", body: "AEP", flag: "no date shown" },
  { ref: "aep-padres-adolescentes-relacion", body: "AEP", flag: "no date shown" },
  { ref: "nji-gaat-het-goed-met-mijn-puber", body: "NL", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 19 Dec 2026; ledger: project file parenting/13-18y/saved-E.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
