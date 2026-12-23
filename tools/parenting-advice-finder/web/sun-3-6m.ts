// Sun safety, 3 to 6 months: what public health and professional bodies advise parents.
// First pass, 22 Dec 2026, by Claude (Opus 5.6), on the owner's ask of 22 Dec 2026 ("Pursue Sun Safety First Aid ...
// That seems quite important"). Independent check by a separate session, 23 Dec 2026 (checks/independent-check.md), applied.
// Every tick was matched by program to the text of the owner's copy; the exact words are in the project file
// parenting/sun-firstaid/quotes/sun-3-6m.md. This file is generated: change parenting/sun-firstaid/scripts/ (project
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
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-safety-in-the-sun", "nhs-sunscreen"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-preventing-sunburn"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-sun-safety", "aap-baby-sunburn"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-sun-safety"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-sun-safety"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-sol-boern-2025", "sst-sol-spaedboern-2025", "sst-sunde-boern-2019"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-cuidar-piel-sol", "aep-fotoproteccion"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["1177-skydda-mot-solen"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-sun-smart", "healthnz-he7012"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-sunburn"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["SST", "AEP", "1177"];

export type Section = "shade" | "clothes" | "sunscreen";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/sun-firstaid/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "B1", "section": "shade", "text": "Keep your baby out of direct sunlight.", "says": {"NHS": ["nhs-safety-in-the-sun", "nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety", "aap-baby-sunburn"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-spaedboern-2025", "sst-sunde-boern-2019"], "AEP": ["aep-cuidar-piel-sol"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart", "healthnz-he7012"], "KH": ["kidshealth-sunburn"]}, "detail": {"AAP": "Under 6 months, out of indirect sunlight too, because of the risk of heatstroke.", "RCN": "When the UV level is 3 or above."}},
  {"id": "S1", "section": "shade", "text": "Keep your baby out of the sun in the middle of the day, when it's strongest.", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety", "aap-baby-sunburn"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"], "AEP": ["aep-cuidar-piel-sol"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"]}, "range": {"NHS": "no age given", "HSE": "no age given", "CPS": "no age given", "SST": "no age given", "AEP": "no age given", "HNZ": "no age given"}, "detail": {"NHS": "11am to 3pm, from March to October.", "HSE": "11am to 3pm.", "AAP": "10am to 4pm.", "CPS": "10am to 2pm.", "RCN": "UV levels are highest from about 9am to 4pm. In summer, early morning and late afternoon are best for going out.", "SST": "12 to 3pm, from April to September.", "AEP": "12 to 4pm.", "1177": "11am to 3pm.", "HNZ": "10am to 4pm, from September to April."}, "note": "The hours differ between bodies."},
  {"id": "S2", "section": "shade", "text": "Look for shade, such as a tree, or make your own with an umbrella or sunshade.", "says": {"HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety", "aap-baby-sunburn"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "AEP": ["aep-fotoproteccion"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"HSE": "no age given", "CPS": "no age given", "AEP": "no age given", "HNZ": "no age given"}},
  {"id": "S5", "section": "shade", "text": "Check the UV index, for example in a weather app, to help plan when to go out.", "says": {"NHS": ["nhs-sunscreen"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"], "AEP": ["aep-cuidar-piel-sol"], "HNZ": ["healthnz-sun-smart"]}, "range": {"NHS": "no age given", "SST": "no age given", "AEP": "no age given", "HNZ": "no age given"}, "detail": {"NHS": "Consider protecting skin when it's 3 or higher.", "RCN": "Protect children when it's 3 or above.", "SST": "Protect skin when it's 3 or more.", "AEP": "Above 5, unprotected sun is a high risk.", "HNZ": "Avoid the sun when it's 3 or higher."}},
  {"id": "S3", "section": "shade", "text": "Protect your baby on cloudy days too: the sun can still burn.", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "AEP": ["aep-cuidar-piel-sol"], "1177": ["1177-skydda-mot-solen"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "AEP": "no age given"}, "detail": {"RCN": "On cool days too.", "KH": "On cool, overcast days too."}},
  {"id": "S12", "section": "shade", "text": "Keep your baby's hat and clothes on in the shade too: some UV still gets through.", "says": {"RCN": ["rcn-sun-safety"], "SST": ["sst-sol-spaedboern-2025"], "AEP": ["aep-cuidar-piel-sol"], "1177": ["1177-skydda-mot-solen"]}, "range": {"AEP": "no age given"}, "detail": {"SST": "When the UV index is high.", "AEP": "On very sunny days, take precautions in the shade too.", "1177": "Some UV reaches the shade."}},
  {"id": "S13", "section": "shade", "text": "Keep your baby cool, and make sure they don't get too hot.", "says": {"NHS": ["nhs-safety-in-the-sun"], "SST": ["sst-sol-spaedboern-2025"]}, "safety": true},
  {"id": "S4", "section": "shade", "text": "Take extra care near water, sand and snow: they reflect the sun's rays onto skin.", "says": {"NHS": ["nhs-sunscreen"], "AAP": ["aap-sun-safety"], "RCN": ["rcn-sun-safety"], "AEP": ["aep-cuidar-piel-sol"], "1177": ["1177-skydda-mot-solen"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "AAP": "no age given", "AEP": "no age given"}, "detail": {"AEP": "Even in the shade on very sunny days."}},
  {"id": "S7", "section": "shade", "text": "Use a sunshade or parasol on the pram or pushchair.", "says": {"NHS": ["nhs-safety-in-the-sun"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-baby-sunburn"], "CPS": ["cps-sun-safety"], "SST": ["sst-sol-spaedboern-2025"]}},
  {"id": "S8", "section": "shade", "text": "Never cover the pram or pushchair with a blanket or cloth: it can get dangerously hot inside.", "says": {"NHS": ["nhs-safety-in-the-sun"], "RCN": ["rcn-sun-safety"]}, "safety": true, "note": "Ireland's HSE gives the same advice in the NHS's words, so the two count once."},
  {"id": "S11", "section": "shade", "text": "Never leave your baby in a parked car: it gets hot very quickly.", "says": {"NHS": ["nhs-safety-in-the-sun"]}, "safety": true},
  {"id": "C1", "section": "clothes", "text": "Cover your baby's skin with clothes, including the arms and legs.", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety", "aap-baby-sunburn"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-spaedboern-2025", "sst-sol-boern-2025"], "AEP": ["aep-fotoproteccion"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AEP": "no age given", "HNZ": "no age given"}, "detail": {"SST": "Clothes that cover the arms and legs."}},
  {"id": "C2", "section": "clothes", "text": "Choose closely woven fabric: it lets less sun through.", "says": {"NHS": ["nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "HSE": "no age given", "AAP": "no age given", "SST": "no age given", "HNZ": "no age given"}, "detail": {"AAP": "Hold it up to the light: the less light shines through, the better.", "RCN": "Hold it up to the light to see how much gets through.", "1177": "Hold it up to the light to check."}},
  {"id": "C2b", "section": "clothes", "text": "Choose loose-fitting clothes.", "says": {"NHS": ["nhs-safety-in-the-sun"], "HSE": ["hse-preventing-sunburn"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-spaedboern-2025", "sst-sol-boern-2025"], "HNZ": ["healthnz-sun-smart"]}, "range": {"HSE": "no age given", "HNZ": "no age given"}, "detail": {"RCN": "They are cooler than tight ones."}},
  {"id": "C4", "section": "clothes", "text": "Dark colours protect better than light ones.", "says": {"HSE": ["hse-preventing-sunburn"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"HSE": "no age given", "HNZ": "no age given"}, "note": "In very hot weather, the NHS suggests light-coloured clothing to keep cool."},
  {"id": "C2d", "section": "clothes", "text": "Clothes with a UPF rating are made to protect against the sun.", "says": {"HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"]}, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "SST": "no age given", "HNZ": "no age given"}, "detail": {"CPS": "Only UV-rated clothing protects the skin under it completely. Put sunscreen under ordinary clothes too.", "RCN": "UPF 50+ gives the best protection.", "SST": "UPF 50 or more, if there is a special need. Ordinary clothes protect well."}},
  {"id": "C3", "section": "clothes", "text": "Put a sun hat on your baby that shades the face, ears and neck.", "says": {"NHS": ["nhs-safety-in-the-sun", "nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-spaedboern-2025", "sst-sol-boern-2025"], "AEP": ["aep-cuidar-piel-sol"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "AEP": "no age given"}, "detail": {"NHS": "A wide brim, or a long flap at the back.", "HSE": "A wide brim.", "AAP": "A wide brim.", "CPS": "A wide brim and back flap.", "RCN": "Bucket, broad-brimmed or legionnaire's hats. Caps aren't recommended.", "SST": "A bucket hat with a wide brim, or a hat with a soft flap at the back.", "AEP": "A wide brim, to protect the eyes, face and neck.", "HNZ": "A broad brim.", "KH": "A wide brim with flaps."}},
  {"id": "C5", "section": "clothes", "text": "Choose a soft hat that folds when your baby lies down.", "says": {"HSE": ["hse-preventing-sunburn"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-spaedboern-2025"]}},
  {"id": "C6", "section": "clothes", "text": "If the hat has long straps, tie them behind your baby's head or trim them, so they can't choke or strangle.", "says": {"RCN": ["rcn-sun-safety"]}, "safety": true},
  {"id": "C8", "section": "clothes", "text": "Use sunglasses with UV protection to protect your baby's eyes.", "says": {"NHS": ["nhs-safety-in-the-sun", "nhs-sunscreen"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "AEP": ["aep-cuidar-piel-sol", "aep-fotoproteccion"], "1177": ["1177-skydda-mot-solen"], "HNZ": ["healthnz-sun-smart", "healthnz-he7012"], "KH": ["kidshealth-sunburn"]}, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "AEP": "no age given"}, "detail": {"NHS": "With wraparound lenses or wide arms, and the CE Mark and British Standard mark.", "AAP": "At least 99% UV protection.", "CPS": "100% UV protection.", "RCN": "Worn as well as a hat.", "HNZ": "Preferably wraparound, labelled as 100% protective.", "KH": "Close-fitting wraparound ones protect best. Check the label."}},
  {"id": "U13", "section": "sunscreen", "text": "Bodies differ on sunscreen for babies under 6 months. They agree that shade and clothing come first.", "says": {"NHS": ["nhs-safety-in-the-sun"], "HSE": ["hse-preventing-sunburn"], "AAP": ["aap-sun-safety"], "CPS": ["cps-sun-safety"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-spaedboern-2025"], "AEP": ["aep-cuidar-piel-sol"], "HNZ": ["healthnz-sun-smart"], "KH": ["kidshealth-sunburn"]}, "differ": [{"text": "Sunscreen isn't recommended under 6 months.", "bodies": ["NHS", "CPS", "RCN", "SST", "KH"]}, {"text": "A little sunscreen on small areas is an option.", "bodies": ["HSE", "AAP", "AEP", "HNZ"]}], "detail": {"HSE": "Shade and clothing are better. If you use sunscreen, choose one made for babies.", "AAP": "Such as the face, if clothing and shade aren't available.", "SST": "Babies who can't crawl or walk should be kept out of direct sun, so they don't need it.", "AEP": "Not recommended in principle under 4 to 6 months. If shade and clothing aren't possible, a little on the face and the backs of the arms and hands.", "HNZ": "For babies, with no age given. It shouldn't be the only protection."}, "note": "Sweden's 1177 suggests sunscreen once a baby has started to crawl or walk."},
  {"id": "H4", "section": "shade", "text": "Protect your baby whatever their skin colour: darker skin can burn and be damaged too.", "says": {"NHS": ["nhs-sunscreen"], "AAP": ["aap-baby-sunburn"], "RCN": ["rcn-sun-safety"], "SST": ["sst-sol-boern-2025"], "1177": ["1177-skydda-mot-solen"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "SST": "no age given"}, "note": "The Spanish Paediatric Association says to take extra care with children at higher risk, and that measures can be eased for children with darker skin."},
  {"id": "H6", "section": "shade", "text": "Take extra care if your baby has fair skin, freckles, red or fair hair, or many moles.", "says": {"NHS": ["nhs-sunscreen"], "AEP": ["aep-fotoproteccion"], "1177": ["1177-skydda-mot-solen"], "KH": ["kidshealth-sunburn"]}, "range": {"NHS": "no age given", "AEP": "no age given"}, "detail": {"1177": "Fair skin or a lot of freckles.", "KH": "Fair skin."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "shade", theme: "safety", title: "In the sun: shade and time of day", intro: "Heatstroke is an emergency: call your country's emergency number. Links on heatstroke, heat exhaustion and sunburn are under When to get help." },
  { id: "clothes", theme: "safety", title: "In the sun: clothes, hats and sunglasses" },
  { id: "sunscreen", theme: "safety", title: "In the sun: sunscreen" },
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
export const BAND_MONTHS: [number, number] = [3, 6];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "B1": {"NHS": [[0, 6]], "HSE": [[0, 12]], "AAP": [[0, 6], [0, 12]], "RCN": [[0, 12]], "SST": [[0, 6]], "AEP": [[0, 36]], "1177": [[0, 12]], "HNZ": [[0, 12]], "KH": [[0, 6]]},
  "S1": {"NHS": [null], "HSE": [null], "AAP": [[0, 12], null], "CPS": [null], "RCN": [[0, 216]], "SST": [null], "AEP": [null], "1177": [[0, 216]], "HNZ": [null]},
  "S2": {"HSE": [null], "AAP": [[0, 6], [0, 12]], "CPS": [null], "RCN": [[0, 216]], "AEP": [null], "1177": [[0, 216]], "HNZ": [null], "KH": [[0, 216]]},
  "S5": {"NHS": [null], "RCN": [[0, 216]], "SST": [null], "AEP": [null], "HNZ": [null]},
  "S3": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[0, 216]], "AEP": [null], "1177": [[0, 216]], "KH": [[0, 216]]},
  "S12": {"RCN": [[0, 216]], "SST": [[0, 6]], "AEP": [null], "1177": [[0, 12]]},
  "S13": {"NHS": [[0, 12]], "SST": [[0, 12]]},
  "S4": {"NHS": [null], "AAP": [null], "RCN": [[0, 216]], "AEP": [null], "1177": [[0, 216]], "KH": [[0, 216]]},
  "S7": {"NHS": [[0, 36]], "HSE": [[0, 36]], "AAP": [[0, 12]], "CPS": [[0, 12]], "SST": [[0, 6]]},
  "S8": {"NHS": [[0, 36]], "RCN": [[0, 36]]},
  "S11": {"NHS": [[0, 60]]},
  "C1": {"NHS": [null], "HSE": [null], "AAP": [[0, 12], null], "CPS": [[0, 12], null], "RCN": [[0, 216]], "SST": [[0, 12], null], "AEP": [null], "1177": [[0, 216]], "HNZ": [null], "KH": [[0, 216]]},
  "C2": {"NHS": [null], "HSE": [null], "AAP": [null], "RCN": [[0, 216]], "SST": [null], "1177": [[0, 216]], "HNZ": [null], "KH": [[0, 216]]},
  "C2b": {"NHS": [[0, 60]], "HSE": [null], "CPS": [[0, 12], null], "RCN": [[0, 216]], "SST": [[0, 12], null], "HNZ": [null]},
  "C4": {"HSE": [null], "1177": [[0, 216]], "HNZ": [null], "KH": [[0, 216]]},
  "C2d": {"HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[0, 216]], "SST": [null], "1177": [[0, 216]], "HNZ": [null]},
  "C3": {"NHS": [[0, 60], null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[0, 216]], "SST": [[0, 12], null], "AEP": [null], "1177": [[0, 12]], "HNZ": [[0, 12], null], "KH": [[0, 216]]},
  "C5": {"HSE": [[0, 12]], "RCN": [[0, 12]], "SST": [[0, 12]]},
  "C6": {"RCN": [[0, 12]]},
  "C8": {"NHS": [[0, 60], null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[0, 216]], "AEP": [null], "1177": [[0, 216]], "HNZ": [[0, 60], null], "KH": [[0, 216]]},
  "U13": {"NHS": [[0, 6]], "HSE": [[0, 6]], "AAP": [[0, 6]], "CPS": [[0, 6]], "RCN": [[0, 6]], "SST": [[0, 6]], "AEP": [[0, 6]], "HNZ": [[0, 12]], "KH": [[0, 6]]},
  "H4": {"NHS": [null], "AAP": [[0, 12]], "RCN": [[0, 216]], "SST": [null], "1177": [[0, 216]], "KH": [[0, 216]]},
  "H6": {"NHS": [null], "AEP": [null], "1177": [[0, 216]], "KH": [[0, 216]]},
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
