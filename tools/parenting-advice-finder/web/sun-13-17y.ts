// Sun safety, 13 to 17 years: what public health and professional bodies advise parents.
// First pass, 22 Dec 2026, by Claude (Opus 5.6), on the owner's ask of 22 Dec 2026 ("Pursue Sun Safety First Aid ...
// That seems quite important"). Independent check by a separate session, 23 Dec 2026 (checks/independent-check.md), applied.
// Every tick was matched by program to the text of the owner's copy; the exact words are in the project file
// parenting/sun-firstaid/quotes/sun-13-17y.md. This file is generated: change parenting/sun-firstaid/scripts/ (project
// files), not this file. One evidence file serves all seven age bands; each page's own ages decide where it counts.
// Scope: shade and time of day, clothing, hats, sunglasses, sunscreen and habits. Sunburn and heat illness are links only.
// Age rule: as the band's other topics (../DECISIONS.md). A page with no age counts as "no age given". Safeguard for wide
// bands (owner's decision, 6 Dec 2026): SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "SST" | "AEP"
  | "1177" | "HNZ" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-sunscreen"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-preventing-sunburn"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-sun-safety"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-sun-safety", "cps-tanning"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-sun-safety"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-sol-boern-2025"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-cuidar-piel-sol", "aep-fotoproteccion"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["1177-skydda-mot-solen"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-sun-smart"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-sunburn"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["SST", "AEP", "1177"];

export type Section = "shade" | "clothes" | "sunscreen" | "habits";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/sun-firstaid/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "S1", "section": "shade", "text": "Keep your teenager out of the sun in the middle of the day, when it's strongest.", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "CPS": ["cps-sun-safety", "cps-tanning"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"], "AEP": ["aep-cuidar-piel-sol"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "SST": "no age given", "AEP": "no age given", "HNZ": "no age given"}, "detail": {"NHS": "11am to 3pm, from March to October.", "HSE": "11am to 3pm.", "AAP": "10am to 4pm.", "CPS": "10am to 2pm on its sun safety page; 11am to 4pm on its page for teenagers.", "RCN": "UV levels are highest from about 9am to 4pm. In summer, early morning and late afternoon are best for going out.", "SST": "12 to 3pm, from April to September.", "AEP": "12 to 4pm.", "1177": "11am to 3pm.", "HNZ": "10am to 4pm, from September to April."}, "note": "The hours differ between bodies."},
  {"id": "S2", "section": "shade", "text": "Look for shade, such as a tree, or make your own with an umbrella or sunshade.", "says": {"HSE": ["hse-preventing-sunburn"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "AEP": ["aep-fotoproteccion"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"HSE": "no age given", "CPS": "no age given", "AEP": "no age given", "HNZ": "no age given"}},
  {"id": "S5", "section": "shade", "text": "Check the UV index, for example in a weather app, to know when your teenager needs protecting.", "says": {"NHS": ["nhs-sunscreen"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"], "AEP": ["aep-cuidar-piel-sol"], "HNZ": ["healthnz-sun-smart"]}, "range": {"NHS": "no age given", "SST": "no age given", "AEP": "no age given", "HNZ": "no age given"}, "detail": {"NHS": "Consider protecting skin when it's 3 or higher.", "RCN": "Protect children when it's 3 or above.", "SST": "Protect skin when it's 3 or more.", "AEP": "Above 5, unprotected sun is a high risk.", "HNZ": "Avoid the sun when it's 3 or higher."}},
  {"id": "S3", "section": "shade", "text": "Protect your teenager on cloudy days too: the sun can still burn.", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "AEP": ["aep-cuidar-piel-sol"], "1177": ["1177-skydda-mot-solen"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "AEP": "no age given"}, "detail": {"RCN": "On cool days too.", "KH": "On cool, overcast days too."}},
  {"id": "S12", "section": "shade", "text": "Keep your teenager's hat and clothes on in the shade too: some UV still gets through.", "says": {"RCN": ["rcn-sun-safety"], "AEP": ["aep-cuidar-piel-sol"]}, "range": {"AEP": "no age given"}, "detail": {"AEP": "On very sunny days, take precautions in the shade too."}},
  {"id": "S4", "section": "shade", "text": "Take extra care near water, sand and snow: they reflect the sun's rays onto skin.", "says": {"NHS": ["nhs-sunscreen"], "AAP": ["aap-sun-safety"], "RCN": ["rcn-sun-safety"], "AEP": ["aep-cuidar-piel-sol"], "1177": ["1177-skydda-mot-solen"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "AAP": "no age given", "AEP": "no age given"}, "detail": {"AEP": "Even in the shade on very sunny days."}},
  {"id": "S10", "section": "shade", "text": "Build up time in the sun gradually at the start of summer.", "says": {"CPS": ["cps-sun-safety"], "AEP": ["aep-fotoproteccion"]}, "range": {"CPS": "no age given", "AEP": "no age given"}},
  {"id": "C1", "section": "clothes", "text": "Cover your teenager's skin with clothes, including the arms and legs.", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"], "AEP": ["aep-fotoproteccion"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "SST": "no age given", "AEP": "no age given", "HNZ": "no age given"}, "detail": {"SST": "Clothes that reach at least the knees and elbows."}},
  {"id": "C2", "section": "clothes", "text": "Choose closely woven fabric: it lets less sun through.", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "SST": "no age given", "HNZ": "no age given"}, "detail": {"AAP": "Hold it up to the light: the less light shines through, the better.", "RCN": "Hold it up to the light to see how much gets through.", "1177": "Hold it up to the light to check."}},
  {"id": "C2b", "section": "clothes", "text": "Choose loose-fitting clothes.", "says": {"HSE": ["hse-preventing-sunburn"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"], "HNZ": ["healthnz-sun-smart"]}, "range": {"HSE": "no age given", "CPS": "no age given", "SST": "no age given", "HNZ": "no age given"}, "detail": {"RCN": "They are cooler than tight ones.", "SST": "They are cool when it's hot."}},
  {"id": "C4", "section": "clothes", "text": "Dark colours protect better than light ones.", "says": {"HSE": ["hse-preventing-sunburn"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"HSE": "no age given", "HNZ": "no age given"}, "note": "In hot weather, the NHS suggests light-coloured clothing to keep cool."},
  {"id": "C2d", "section": "clothes", "text": "Clothes with a UPF rating are made to protect against the sun.", "says": {"HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"]}, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "SST": "no age given", "HNZ": "no age given"}, "detail": {"CPS": "Only UV-rated clothing protects the skin under it completely. Put sunscreen under ordinary clothes too.", "RCN": "UPF 50+ gives the best protection.", "SST": "UPF 50 or more, if there is a special need. Ordinary clothes protect well."}},
  {"id": "C3", "section": "clothes", "text": "Encourage your teenager to wear a sun hat that shades the face, ears and neck.", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"], "AEP": ["aep-cuidar-piel-sol"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "SST": "no age given", "AEP": "no age given", "HNZ": "no age given"}, "detail": {"NHS": "A wide brim.", "HSE": "A wide brim.", "AAP": "A 3-inch brim all round.", "CPS": "A wide brim and back flap.", "RCN": "Bucket, broad-brimmed or legionnaire's hats. Caps aren't recommended.", "SST": "A wide brim.", "AEP": "A wide brim, to protect the eyes, face and neck.", "HNZ": "A broad brim, or a cap with flaps.", "KH": "A wide brim with flaps."}, "note": "Sweden's 1177 says a sun hat or a cap."},
  {"id": "C8", "section": "clothes", "text": "Use sunglasses with UV protection to protect your teenager's eyes.", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "AEP": ["aep-cuidar-piel-sol", "aep-fotoproteccion"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "AEP": "no age given", "HNZ": "no age given"}, "detail": {"NHS": "With wraparound lenses or wide arms, and the CE Mark and British Standard mark.", "AAP": "At least 99% UV protection.", "CPS": "100% UV protection.", "RCN": "Worn as well as a hat.", "HNZ": "Preferably wraparound, labelled as 100% protective.", "KH": "Close-fitting wraparound ones protect best. Check the label."}},
  {"id": "C10", "section": "clothes", "text": "For swimming, choose swimwear that covers more skin.", "says": {"HSE": ["hse-preventing-sunburn"], "RCN": ["rcn-sun-safety"], "1177": ["1177-skydda-mot-solen"]}, "range": {"HSE": "no age given"}, "detail": {"HSE": "The shoulders and back.", "RCN": "A rash vest or wetsuit.", "1177": "A T-shirt and long swim shorts, or swimwear with UV protection."}},
  {"id": "U14b", "section": "sunscreen", "text": "Put sunscreen on the skin that clothes don't cover.", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"]}, "range": {"NHS": "no age given", "HSE": "no age given", "CPS": "no age given", "SST": "no age given", "HNZ": "no age given"}, "detail": {"CPS": "Under ordinary clothes too.", "HNZ": "Such as the face."}},
  {"id": "U1", "section": "sunscreen", "text": "Use sunscreen of at least SPF 30.", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"], "AEP": ["aep-cuidar-piel-sol"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "HSE": "no age given", "CPS": "no age given", "SST": "no age given", "AEP": "no age given", "HNZ": "no age given"}, "detail": {"HSE": "50+ for children.", "AEP": "At least 30; for children, better 50."}, "note": "The American Academy of Pediatrics says at least SPF 15, and that 15 or 30 should be fine for most people. An undated page of the Spanish Paediatric Association says 15 or higher."},
  {"id": "U2", "section": "sunscreen", "text": "Choose sunscreen that protects against both UVA and UVB rays, often labelled \"broad spectrum\".", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "RCN": ["rcn-sun-safety"], "AEP": ["aep-cuidar-piel-sol"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "AEP": "no age given", "HNZ": "no age given"}, "detail": {"NHS": "At least 4-star UVA protection.", "HSE": "Ideally 4 or 5 stars for UVA."}},
  {"id": "U10", "section": "sunscreen", "text": "Choose water-resistant sunscreen.", "says": {"NHS": ["nhs-sunscreen"], "RCN": ["rcn-sun-safety"], "AEP": ["aep-fotoproteccion"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "AEP": "no age given", "HNZ": "no age given"}, "detail": {"NHS": "If sweating or water is likely."}},
  {"id": "U3", "section": "sunscreen", "text": "Don't rely on sunscreen alone: shade and clothing matter too.", "says": {"NHS": ["nhs-sunscreen"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"], "AEP": ["aep-cuidar-piel-sol"]}, "range": {"NHS": "no age given", "SST": "no age given", "AEP": "no age given"}},
  {"id": "U4", "section": "sunscreen", "text": "Don't use sunscreen as a reason to stay in the sun for longer.", "says": {"NHS": ["nhs-sunscreen"], "AAP": ["aap-sun-safety"], "AEP": ["aep-fotoproteccion"]}, "range": {"NHS": "no age given", "AAP": "no age given", "AEP": "no age given"}},
  {"id": "U7", "section": "sunscreen", "text": "Use plenty of sunscreen: most people use too little.", "says": {"NHS": ["nhs-sunscreen"], "AAP": ["aap-sun-safety"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"], "AEP": ["aep-cuidar-piel-sol"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"]}, "range": {"NHS": "no age given", "AAP": "no age given", "SST": "no age given", "AEP": "no age given", "HNZ": "no age given"}},
  {"id": "U8", "section": "sunscreen", "text": "Don't miss the ears, nose, neck and tops of the feet.", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "CPS": ["cps-sun-safety"], "1177": ["1177-skydda-mot-solen"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "U5", "section": "sunscreen", "text": "Put sunscreen on 15 to 30 minutes before going outside.", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "AEP": ["aep-cuidar-piel-sol"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "AEP": "no age given", "HNZ": "no age given"}, "detail": {"NHS": "30 minutes before, and again just before.", "HSE": "Around 20 minutes.", "AAP": "15 to 30 minutes.", "CPS": "At least 30 minutes.", "RCN": "At least 20 minutes.", "AEP": "Half an hour.", "HNZ": "20 minutes.", "KH": "20 minutes."}},
  {"id": "U5b", "section": "sunscreen", "text": "Putting on two layers before going out protects better than one.", "says": {"NHS": ["nhs-sunscreen"], "SST": ["sst-sol-boern-2025"]}, "range": {"NHS": "no age given", "SST": "no age given"}, "detail": {"NHS": "30 minutes before going out, and just before.", "SST": "About 20 minutes apart."}},
  {"id": "U6a", "section": "sunscreen", "text": "Put more sunscreen on about every 2 hours.", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "HNZ": "no age given"}, "detail": {"CPS": "Every 2 to 3 hours."}, "note": "Two bodies say less often: the Danish Health Authority says sunscreen put on properly in the morning still protects in the afternoon, unless a child has sweated a lot or been in the water. Sweden's 1177 says after bathing and now and then as needed, or every 2 hours if you bathe a lot."},
  {"id": "U6b", "section": "sunscreen", "text": "Put more on after swimming or sweating, even if the sunscreen is water-resistant.", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "CPS": ["cps-sun-safety"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "HNZ": "no age given"}},
  {"id": "U9", "section": "sunscreen", "text": "Check the sunscreen is still in date.", "says": {"NHS": ["nhs-sunscreen"], "RCN": ["rcn-sun-safety"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "HNZ": "no age given"}},
  {"id": "U17", "section": "sunscreen", "text": "Keep sunscreen somewhere cool and out of the sun.", "says": {"RCN": ["rcn-sun-safety"], "1177": ["1177-skydda-mot-solen"]}, "detail": {"RCN": "Under 30°C."}},
  {"id": "H1", "section": "habits", "text": "Protect yourself from the sun too: children copy what you do.", "says": {"AAP": ["aap-sun-safety"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"]}, "range": {"AAP": "no age given", "CPS": "no age given", "SST": "no age given"}},
  {"id": "H4", "section": "habits", "text": "Protect your teenager whatever their skin colour: darker skin can burn and be damaged too.", "says": {"NHS": ["nhs-sunscreen"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"], "1177": ["1177-skydda-mot-solen"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "SST": "no age given"}, "note": "The Spanish Paediatric Association says to take extra care with children at higher risk, and that measures can be eased for children with darker skin."},
  {"id": "H6", "section": "habits", "text": "Take extra care if your teenager has fair skin, freckles, red or fair hair, or many moles.", "says": {"NHS": ["nhs-sunscreen"], "AEP": ["aep-fotoproteccion"], "1177": ["1177-skydda-mot-solen"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "AEP": "no age given"}, "detail": {"1177": "Fair skin or a lot of freckles.", "KH": "Fair skin."}},
  {"id": "H3", "section": "habits", "text": "A tan doesn't properly protect your teenager's skin from the sun.", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AEP": ["aep-fotoproteccion"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AEP": "no age given"}, "detail": {"NHS": "There's no safe or healthy way to get a tan.", "AEP": "It protects only partly."}, "note": "The Canadian Paediatric Society says there is no such thing as a safe tan."},
  {"id": "H2", "section": "habits", "text": "Sunbeds aren't safe for children or teenagers.", "says": {"NHS": ["nhs-sunscreen"], "CPS": ["cps-tanning"], "SST": ["sst-sol-boern-2025"], "AEP": ["aep-cuidar-piel-sol"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"]}, "range": {"NHS": "no age given", "CPS": "no age given", "SST": "no age given", "AEP": "no age given", "HNZ": "no age given"}, "detail": {"NHS": "Illegal under 18 in the UK.", "CPS": "Children and teens should never use them.", "SST": "Avoid them.", "AEP": "They can burn and age skin, and raise the risk of skin cancer.", "1177": "You must be 18 or over in Sweden.", "HNZ": "They raise the risk of melanoma."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "shade", theme: "safety", title: "In the sun: shade and time of day", intro: "Heatstroke is an emergency: call your country's emergency number. Links on heatstroke, heat exhaustion and sunburn are under When to get help." },
  { id: "clothes", theme: "safety", title: "In the sun: clothes, hats and sunglasses" },
  { id: "sunscreen", theme: "safety", title: "In the sun: sunscreen" },
  { id: "habits", theme: "safety", title: "In the sun: good habits" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page. */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "sun", title: "Sun safety", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [156, 216];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "S1": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [[144, 216], null], "RCN": [[0, 216]], "SST": [null], "AEP": [null], "1177": [[0, 216]], "HNZ": [null]},
  "S2": {"HSE": [null], "CPS": [null], "RCN": [[0, 216]], "AEP": [null], "1177": [[0, 216]], "HNZ": [null], "KH": [[0, 216]]},
  "S5": {"NHS": [null], "RCN": [[0, 216]], "SST": [null], "AEP": [null], "HNZ": [null]},
  "S3": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[0, 216]], "AEP": [null], "1177": [[0, 216]], "KH": [[0, 216]]},
  "S12": {"RCN": [[0, 216]], "AEP": [null]},
  "S4": {"NHS": [null], "AAP": [null], "RCN": [[0, 216]], "AEP": [null], "1177": [[0, 216]], "KH": [[0, 216]]},
  "S10": {"CPS": [null], "AEP": [null]},
  "C1": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[0, 216]], "SST": [null], "AEP": [null], "1177": [[0, 216]], "HNZ": [null], "KH": [[0, 216]]},
  "C2": {"NHS": [null], "HSE": [null], "AAP": [null], "RCN": [[0, 216]], "SST": [null], "1177": [[0, 216]], "HNZ": [null], "KH": [[0, 216]]},
  "C2b": {"HSE": [null], "CPS": [null], "RCN": [[0, 216]], "SST": [null], "HNZ": [null]},
  "C4": {"HSE": [null], "1177": [[0, 216]], "HNZ": [null], "KH": [[0, 216]]},
  "C2d": {"HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[0, 216]], "SST": [null], "1177": [[0, 216]], "HNZ": [null]},
  "C3": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[0, 216]], "SST": [null], "AEP": [null], "HNZ": [null], "KH": [[0, 216]]},
  "C8": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[0, 216]], "AEP": [null], "1177": [[0, 216]], "HNZ": [null], "KH": [[0, 216]]},
  "C10": {"HSE": [null], "RCN": [[0, 216]], "1177": [[0, 216]]},
  "U14b": {"NHS": [null], "HSE": [null], "CPS": [null], "RCN": [[0, 216]], "SST": [null], "1177": [[0, 216]], "HNZ": [null]},
  "U1": {"NHS": [null], "HSE": [null], "CPS": [null], "RCN": [[0, 216]], "SST": [null], "AEP": [null], "1177": [[0, 216]], "HNZ": [null], "KH": [[0, 216]]},
  "U2": {"NHS": [null], "HSE": [null], "AAP": [null], "RCN": [[0, 216]], "AEP": [null], "HNZ": [null], "KH": [[0, 216]]},
  "U10": {"NHS": [null], "RCN": [[0, 216]], "AEP": [null], "1177": [[0, 216]], "HNZ": [null], "KH": [[0, 216]]},
  "U3": {"NHS": [null], "RCN": [[0, 216]], "SST": [null], "AEP": [null]},
  "U4": {"NHS": [null], "AAP": [null], "AEP": [null]},
  "U7": {"NHS": [null], "AAP": [null], "RCN": [[0, 216]], "SST": [null], "AEP": [null], "1177": [[0, 216]], "HNZ": [null]},
  "U8": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "1177": [[0, 216]]},
  "U5": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[0, 216]], "AEP": [null], "HNZ": [null], "KH": [[0, 216]]},
  "U5b": {"NHS": [null], "SST": [null]},
  "U6a": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[0, 216]], "HNZ": [null], "KH": [[0, 216]]},
  "U6b": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "1177": [[0, 216]], "HNZ": [null], "KH": [[0, 216]]},
  "U9": {"NHS": [null], "RCN": [[0, 216]], "1177": [[0, 216]], "HNZ": [null], "KH": [[0, 216]]},
  "U17": {"RCN": [[0, 216]], "1177": [[0, 216]]},
  "H1": {"AAP": [null], "CPS": [null], "RCN": [[0, 216]], "SST": [null]},
  "H4": {"NHS": [null], "RCN": [[0, 216]], "SST": [null], "1177": [[0, 216]], "KH": [[0, 216]]},
  "H6": {"NHS": [null], "AEP": [null], "1177": [[0, 216]], "KH": [[0, 216]]},
  "H3": {"NHS": [null], "HSE": [null], "AEP": [null]},
  "H2": {"NHS": [null], "CPS": [null], "SST": [null], "AEP": [null], "1177": [[0, 216]], "HNZ": [null]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [

];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {

};
// Points whose agreement holds for only part of the band: the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aep-cuidar-piel-sol", body: "AEP", flag: "no date shown" },
  { ref: "aep-fotoproteccion", body: "AEP", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 22 Dec 2026; ledger: project file parenting/sun-firstaid/saved.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
