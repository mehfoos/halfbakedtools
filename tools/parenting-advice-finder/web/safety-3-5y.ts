// Safety at play, 3–5 years (third to fifth birthday): what public health and professional bodies advise parents
// about playgrounds and play equipment, trampolines, bikes, trikes and scooters, and play near roads.
// 11 Dec 2026: FIRST PASS by Claude (Opus 5.5, high effort), round 2 of the 3–5 years band (owner's "Pursue and
// complete the 4 remaining items as well", 11 Dec 2026). On the 3–5 years page since 12 Dec 2026 (PR 36). Every tick was matched by program to the
// owner's copy; the exact words are in the project file parenting/3-5y/safety-3-5y-first-pass-quotes.md. This file is
// generated: change parenting/3-5y/scripts/build_safety.py and safety_ev.py (project files), not this file.
// INDEPENDENT CHECK by a separate session (Opus 5.5, 11 Dec 2026; project file
// parenting/3-5y/safety-3-5y-independent-check.md), applied the same day: A1 (Raising Children Network off T1, its
// view in the note), A2, A3 (Health New Zealand's book), B1 (Singapore's HPB), B2-B6, C1-C6 (new points). Not applied:
// D1-D7 (optional).
// Bodies: Ireland's HSE, the American Academy of Pediatrics, the Canadian Paediatric Society, Raising Children
// Network, Health New Zealand's book (3 to 5 years chapter and its road safety section) and Singapore's HPB. Most safety pages give no age range. Most points are safety-related, so one body is enough to show them:
// S8, S9 and S10 rest on the AAP alone; every other point has at least two bodies.
// Age rule and safeguard: as in sleep-3-5y.ts. Raising Children Network's trampoline page is for 6 to 15 years: only
// its lines on children under 6 are used, in T1's note. Labels are worked out by labelFor() from the agreement rules in
// ../DECISIONS.md. Writing rules: one claim per point; never a claim no body makes; keep the limits bodies attach on
// the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "HSE" | "AAP" | "CPS" | "RCN" | "HNZ" | "HPB";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-playgrounds-roads", "hse-scooters", "hse-playing-outdoors"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-playground-safety", "aap-home-playground", "aap-bike-helmet", "aap-trampolines"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-home-trampolines", "cps-bike-helmets", "cps-preschooler-safety", "cps-risky-play"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-playground-safety", "rcn-bikes-scooters"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-activity-3y", "hpb-activity-preschooler"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = [];

export type Section = "playground" | "home" | "trampoline" | "wheels" | "roads";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/3-5y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "S1", "section": "playground", "text": "Actively supervise your child when they play in playgrounds and on play equipment.", "says": {"HSE": ["hse-playgrounds-roads", "hse-playing-outdoors"], "AAP": ["aap-playground-safety", "aap-home-playground"], "CPS": ["cps-preschooler-safety"], "RCN": ["rcn-playground-safety"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}, "detail": {"HSE": "Especially on bouncy castles.", "CPS": "Preschoolers can't always remember safety rules when they are excited or caught up in active play.", "HNZ": "At all times, especially in unfamiliar places, from a distance that suits what your child can do."}},
  {"id": "S2", "section": "playground", "text": "Choose play equipment that suits your child's age and size.", "says": {"HSE": ["hse-playgrounds-roads", "hse-playing-outdoors"], "AAP": ["aap-playground-safety"], "RCN": ["rcn-playground-safety"], "HPB": ["hpb-activity-3y"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given", "HPB": "3-year-olds"}, "detail": {"RCN": "For 3 to 5 years, equipment less than 1.5 m high."}},
  {"id": "S3", "section": "playground", "text": "Look for a soft surface under play equipment, such as mulch, sand or rubber, not concrete or other hard ground.", "says": {"HSE": ["hse-playing-outdoors"], "AAP": ["aap-playground-safety", "aap-home-playground"], "RCN": ["rcn-playground-safety"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}, "detail": {"AAP": "Grass may look soft, but it doesn't absorb the shock of a fall."}},
  {"id": "S4", "section": "playground", "text": "Check that equipment is in good condition, with no sharp edges or parts sticking out.", "says": {"HSE": ["hse-playgrounds-roads", "hse-playing-outdoors"], "AAP": ["aap-playground-safety", "aap-home-playground"], "CPS": ["cps-risky-play"], "RCN": ["rcn-playground-safety"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "C4", "section": "playground", "text": "Check that slides and climbing frames have rails, hand grips or high sides to stop falls.", "says": {"HSE": ["hse-playgrounds-roads", "hse-playing-outdoors"], "AAP": ["aap-playground-safety"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}},
  {"id": "C2", "section": "playground", "text": "On hot days, choose a playground with shade over the equipment.", "says": {"AAP": ["aap-playground-safety"], "RCN": ["rcn-playground-safety"]}, "safety": true, "range": {"AAP": "no age given"}},
  {"id": "S5", "section": "playground", "text": "On sunny days, check that metal slides and other surfaces aren't hot enough to burn.", "says": {"AAP": ["aap-playground-safety", "aap-home-playground"], "RCN": ["rcn-playground-safety"]}, "safety": true, "range": {"AAP": "no age given"}},
  {"id": "S6", "section": "playground", "text": "Make sure your child has no cords or drawstrings on clothes or hats when playing on equipment: they can get caught and strangle.", "says": {"HSE": ["hse-playgrounds-roads", "hse-playing-outdoors"], "AAP": ["aap-playground-safety", "aap-home-playground"], "RCN": ["rcn-playground-safety"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}},
  {"id": "S7", "section": "playground", "text": "Take your child's bike helmet off before they play on playground equipment.", "says": {"AAP": ["aap-playground-safety", "aap-home-playground"], "CPS": ["cps-preschooler-safety"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"AAP": "no age given"}, "detail": {"RCN": "A helmet can be a choking hazard when a child isn't riding."}},
  {"id": "S8", "section": "playground", "text": "Never tie ropes, skipping ropes or pet leads to play equipment: children can strangle on them.", "says": {"AAP": ["aap-playground-safety", "aap-home-playground"]}, "safety": true, "range": {"AAP": "no age given"}},
  {"id": "S9", "section": "playground", "text": "Don't go down a slide with your child on your lap: their legs can get caught and hurt.", "says": {"AAP": ["aap-playground-safety"]}, "safety": true, "range": {"AAP": "no age given"}},
  {"id": "S10", "section": "playground", "text": "Teach your child not to run or walk in front of moving swings.", "says": {"AAP": ["aap-playground-safety", "aap-home-playground"]}, "safety": true, "range": {"AAP": "no age given"}},
  {"id": "E1", "section": "home", "text": "Buy home play equipment that meets a safety standard.", "says": {"HSE": ["hse-playing-outdoors"], "AAP": ["aap-home-playground"], "RCN": ["rcn-playground-safety"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}, "detail": {"HSE": "A recognised safety symbol such as the CE mark.", "AAP": "In the US, labelled as meeting ASTM F1148.", "RCN": "In Australia, the relevant Australian standard, such as AS/NZS 8124."}},
  {"id": "E2", "section": "home", "text": "Put home play equipment together properly, on level ground, and fix it firmly to the ground.", "says": {"HSE": ["hse-playing-outdoors"], "AAP": ["aap-home-playground"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}},
  {"id": "E3", "section": "home", "text": "Place it well away from walls and fences.", "says": {"HSE": ["hse-playing-outdoors"], "AAP": ["aap-home-playground"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}, "detail": {"HSE": "Also away from trees, hedges, powerlines and hard surfaces.", "AAP": "At least 6 feet (about 2 m)."}},
  {"id": "T1", "section": "trampoline", "text": "Children under 6 shouldn't use trampolines.", "says": {"HSE": ["hse-playing-outdoors"], "AAP": ["aap-trampolines"], "CPS": ["cps-home-trampolines"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given"}, "detail": {"AAP": "Children of all ages should avoid trampolines, except with professional coaches and special equipment.", "CPS": "Recreational trampolines are not safe, for children of any age. Parents should not buy one for home; injuries happen even when adults are watching."}, "note": "Raising Children Network says to wait until your child is over 6 before getting a trampoline, and that trampolines over 0.5 m high aren't recommended for children under 6; its playground page (for 1 to 8 years) mentions introducing children gradually to trampolines along with other play equipment."},
  {"id": "C1", "section": "trampoline", "text": "If older children have a trampoline at home, take the ladder away after use, so younger children can't climb on alone.", "says": {"HSE": ["hse-playing-outdoors"], "AAP": ["aap-trampolines"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}},
  {"id": "T2", "section": "trampoline", "text": "Trampoline parks are not safer than home trampolines.", "says": {"AAP": ["aap-trampolines"], "CPS": ["cps-home-trampolines"]}, "safety": true, "range": {"AAP": "no age given", "CPS": "no age given"}, "detail": {"AAP": "Wait until your child is at least 6. Bouncy houses and foam pits can be dangerous for little ones too."}},
  {"id": "W1", "section": "wheels", "text": "Your child should wear a helmet every time they ride a bike, trike or scooter.", "says": {"HSE": ["hse-playgrounds-roads", "hse-scooters"], "AAP": ["aap-bike-helmet"], "CPS": ["cps-bike-helmets", "cps-preschooler-safety", "cps-risky-play"], "RCN": ["rcn-bikes-scooters"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}, "detail": {"AAP": "Start as soon as they ride scooters or tricycles, so it becomes a habit."}},
  {"id": "W2", "section": "wheels", "text": "The helmet must fit properly, with the strap fastened snugly under the chin.", "says": {"HSE": ["hse-playgrounds-roads", "hse-scooters"], "AAP": ["aap-bike-helmet"], "CPS": ["cps-bike-helmets"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "W3", "section": "wheels", "text": "Choose a helmet that meets a safety standard: look for the label.", "says": {"AAP": ["aap-bike-helmet"], "CPS": ["cps-bike-helmets"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"AAP": "no age given", "CPS": "no age given"}},
  {"id": "W4", "section": "wheels", "text": "Take your child with you to try helmets on when you buy one.", "says": {"CPS": ["cps-bike-helmets"], "RCN": ["rcn-bikes-scooters"]}, "range": {"CPS": "no age given"}},
  {"id": "W5", "section": "wheels", "text": "Don't use a second-hand helmet: it may have been damaged in a crash.", "says": {"CPS": ["cps-bike-helmets"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"CPS": "no age given"}, "detail": {"CPS": "Unless you know its history."}},
  {"id": "W6", "section": "wheels", "text": "Replace a helmet after a crash or a hard fall.", "says": {"CPS": ["cps-bike-helmets"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"CPS": "no age given"}},
  {"id": "W7", "section": "wheels", "text": "Wear a helmet yourself when you ride: your child learns from you.", "says": {"AAP": ["aap-bike-helmet"], "CPS": ["cps-bike-helmets"], "RCN": ["rcn-bikes-scooters"]}, "range": {"AAP": "no age given", "CPS": "no age given"}},
  {"id": "W9", "section": "wheels", "text": "On a scooter, knee, elbow and wrist pads help protect your child.", "says": {"HSE": ["hse-playgrounds-roads", "hse-scooters"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"HSE": "no age given"}},
  {"id": "W10", "section": "wheels", "text": "Make sure the bike or scooter suits your child's age and size.", "says": {"HSE": ["hse-playgrounds-roads", "hse-scooters"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"HSE": "no age given"}, "detail": {"RCN": "Many injuries happen when a child rides a bike that's too big."}},
  {"id": "W11", "section": "wheels", "text": "Check that the brakes and other parts work.", "says": {"HSE": ["hse-playgrounds-roads"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"HSE": "no age given"}},
  {"id": "W12", "section": "wheels", "text": "Help drivers and others see your child when they ride, for example with bright or reflective clothing.", "says": {"HSE": ["hse-playgrounds-roads"], "AAP": ["aap-bike-helmet"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}, "detail": {"AAP": "Reflective stickers and LED lights on the helmet."}},
  {"id": "W15", "section": "wheels", "text": "Your child should wear shoes when riding a bike or trike.", "says": {"RCN": ["rcn-bikes-scooters"], "HNZ": ["healthnz-he7012"]}, "safety": true, "detail": {"RCN": "Enclosed shoes, in case feet get caught in the spokes or chain or are used as brakes."}},
  {"id": "C6", "section": "wheels", "text": "Teach your child how to ride, including how to brake, with plenty of practice in a safe space.", "says": {"HSE": ["hse-scooters"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"HSE": "no age given"}},
  {"id": "W13", "section": "wheels", "text": "Let your child ride or scoot in safe places away from roads and traffic.", "says": {"HSE": ["hse-playgrounds-roads", "hse-scooters"], "RCN": ["rcn-bikes-scooters"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HSE": "no age given"}},
  {"id": "W14", "section": "wheels", "text": "Stay with your child while they ride or scoot.", "says": {"HSE": ["hse-playgrounds-roads", "hse-scooters"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"HSE": "no age given"}, "detail": {"HSE": "Young children are most at risk of injuries on push scooters."}},
  {"id": "R1", "section": "roads", "text": "Your child shouldn't cross the road without an adult.", "says": {"HSE": ["hse-playgrounds-roads"], "CPS": ["cps-preschooler-safety"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HSE": "no age given"}, "detail": {"HSE": "Always stay with children on or near roads. Children under 12 should not cross the road alone.", "CPS": "Preschoolers can't yet judge the distance or speed of moving things, such as cars.", "HNZ": "Always hold your child's hand to cross the road. A child under 8 is not mature enough to cross alone."}},
  {"id": "C3", "section": "roads", "text": "A fence around a play area helps stop young children running onto a road or driveway.", "says": {"RCN": ["rcn-playground-safety"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}},
  {"id": "R2", "section": "roads", "text": "Start teaching your child simple road safety rules.", "says": {"HSE": ["hse-playgrounds-roads"], "CPS": ["cps-preschooler-safety"], "RCN": ["rcn-bikes-scooters"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-activity-preschooler"]}, "safety": true, "range": {"HSE": "no age given", "HNZ": "no age given"}, "detail": {"CPS": "For example, \"stop, look and listen\" when you call their name, especially around traffic."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "playground", theme: "safety", title: "Playgrounds and play equipment", intro: "Most bodies' safety pages give no age range. Bodies' advice on why outdoor and risky play are good is under Play. Safety at home, around water and in the car is a topic of its own (round 3, 12 Dec 2026). Sun safety is not covered." },
  { id: "home", theme: "safety", title: "Play equipment at home" },
  { id: "trampoline", theme: "safety", title: "Trampolines" },
  { id: "wheels", theme: "safety", title: "Bikes, trikes and scooters" },
  { id: "roads", theme: "safety", title: "Near roads" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 3–5 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "safety", title: "Safety at play", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [36, 60];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "S1": {"HSE": [null], "AAP": [null], "CPS": [[36, 60]], "RCN": [[12, 96]], "HNZ": [[36, 60]]},
  "S2": {"HSE": [null], "AAP": [null], "RCN": [[12, 96]], "HPB": [[36, 48]]},
  "S3": {"HSE": [null], "AAP": [null], "RCN": [[12, 96]]},
  "S4": {"HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[12, 96]]},
  "C4": {"HSE": [null], "AAP": [null]},
  "C2": {"AAP": [null], "RCN": [[12, 96]]},
  "S5": {"AAP": [null], "RCN": [[12, 96]]},
  "S6": {"HSE": [null], "AAP": [null], "RCN": [[12, 96]]},
  "S7": {"AAP": [null], "CPS": [[36, 60]], "RCN": [[36, 156]]},
  "S8": {"AAP": [null]},
  "S9": {"AAP": [null]},
  "S10": {"AAP": [null]},
  "E1": {"HSE": [null], "AAP": [null], "RCN": [[12, 96]]},
  "E2": {"HSE": [null], "AAP": [null]},
  "E3": {"HSE": [null], "AAP": [null]},
  "T1": {"HSE": [null], "AAP": [null], "CPS": [null]},
  "C1": {"HSE": [null], "AAP": [null]},
  "T2": {"AAP": [null], "CPS": [null]},
  "W1": {"HSE": [null], "AAP": [null], "CPS": [[36, 60], null], "RCN": [[36, 156]], "HNZ": [[36, 60]]},
  "W2": {"HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[36, 156]]},
  "W3": {"AAP": [null], "CPS": [null], "RCN": [[36, 156]]},
  "W4": {"CPS": [null], "RCN": [[36, 156]]},
  "W5": {"CPS": [null], "RCN": [[36, 156]]},
  "W6": {"CPS": [null], "RCN": [[36, 156]]},
  "W7": {"AAP": [null], "CPS": [null], "RCN": [[36, 156]]},
  "W9": {"HSE": [null], "RCN": [[36, 156]]},
  "W10": {"HSE": [null], "RCN": [[36, 156]]},
  "W11": {"HSE": [null], "RCN": [[36, 156]]},
  "W12": {"HSE": [null], "AAP": [null], "RCN": [[36, 156]]},
  "W15": {"RCN": [[36, 156]], "HNZ": [[36, 60]]},
  "C6": {"HSE": [null], "RCN": [[36, 156]]},
  "W13": {"HSE": [null], "RCN": [[36, 156]], "HNZ": [[36, 60]]},
  "W14": {"HSE": [null], "RCN": [[36, 156]]},
  "R1": {"HSE": [null], "CPS": [[36, 60]], "HNZ": [[36, 60], null]},
  "C3": {"RCN": [[12, 96]], "HNZ": [null]},
  "R2": {"HSE": [null], "CPS": [[36, 60]], "RCN": [[36, 156]], "HNZ": [null], "HPB": [[36, 72]]},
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

];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 11 Dec 2026; ledger: project files parenting/3-5y/round2/saved-2026-12-11.tsv and parenting/3-5y/owner-copies-3-5y.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
