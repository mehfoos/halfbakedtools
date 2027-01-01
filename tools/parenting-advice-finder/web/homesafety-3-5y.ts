// Safety at home and in the car, 3–5 years (third to fifth birthday): what public health and professional bodies
// advise parents about falls, burns, scalds and fire, poisons and batteries, choking, cords and plastic bags, water,
// and car seats. Playgrounds, trampolines, bikes, scooters and roads are in safety-3-5y.ts ("Safety at play").
// 12 Dec 2026: FIRST PASS by Claude (Opus 5.5, high effort), round 3 of the 3–5 years band (owner, 12 Dec 2026: "Home
// safety: include"). On the 3–5 years page (round 3). Every tick was matched by program to the owner's copy; the exact words are in
// the project file parenting/3-5y/homesafety-3-5y-first-pass-quotes.md. This file is generated: change
// parenting/3-5y/scripts/build_homesafety.py and homesafety_ev.py (project files), not this file.
// INDEPENDENT CHECK by a separate session (Opus 5.5, 12 Dec 2026; project file
// parenting/3-5y/homesafety-3-5y-independent-check.md), applied the same day: A1 (the NHS page counted as under 5 by
// its opening, lines not written for babies), A2 (knives and sharp things), A3 (CPS preschooler page), A4 (not-shown
// list), B1-B7, B9, section C (new points), D. B8 (eating M11) is for the build thread.
// Bodies: the NHS ("Baby and toddler safety", read as under 5 by its opening), Ireland's HSE (web pages and its book "My Child: 2 to 5 Years"), the American Academy of Pediatrics, the
// Canadian Paediatric Society, Raising Children Network, 1177 (Sweden; quoted in Swedish), Health New Zealand's book
// (3 to 5 years chapter and its general safety pages), Singapore's HPB and KidsHealth NZ (its own sentences only).
// Every point is safety-related, so one body is enough to show it.
// Ages: most bodies' home safety pages give no age range, or cover babies to school age. The AAP's toddler drowning
// page is left out, except its lines that state their own age (bathing alone under 6; swim lessons from the first
// birthday, in W16's note only). Health New Zealand's general safety pages are used through the 3 to 5 years
// chapter's own pointer (p.169: "Check Keeping your child healthy and safe on page 186").
// Age rule and safeguard: as in sleep-3-5y.ts. Labels are worked out by labelFor() from the agreement rules in
// ../DECISIONS.md. Writing rules: one claim per point; never a claim no body makes; keep the limits bodies attach on
// the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "1177" | "HNZ"
  | "HPB" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-baby-toddler-safety", "nhs-safety-in-the-sun", "nhs-child-accident"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-child-proof-home", "hse-poison-risks", "hse-preventing-falls", "hse-chemicals", "hse-water-home", "hse-water-outside", "hse-car-seats", "hse-my-child-2-5", "hse-food-choking", "hse-non-food-choking", "hse-burns-liquids"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-home-safety", "aap-forward-facing-seats", "aap-water-toddlers", "aap-emergency-services", "aap-poison-prevention"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-water-safety", "cps-preschooler-safety", "cps-keep-child-safe"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-indoor-safety", "rcn-home-safety", "rcn-burns-prevention", "rcn-water-safety", "rcn-car-seats", "rcn-family-meals-tips", "rcn-household-poisons", "rcn-strangulation", "rcn-falls"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-sakerhet"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-child-safe-home"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-parenting-3-5", "kidshealth-poisoning"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["1177"];

export type Section = "home" | "falls" | "burns" | "poisons" | "choking" | "water" | "car";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/3-5y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "H1", "section": "home", "text": "Supervise your child closely, at home and away.", "says": {"HSE": ["hse-child-proof-home", "hse-my-child-2-5"], "CPS": ["cps-preschooler-safety"], "RCN": ["rcn-home-safety"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "detail": {"HSE": "Safety equipment doesn't replace supervision: children this age don't understand danger.", "RCN": "Even in a child-proofed home, children still have tumbles and falls.", "HNZ": "At all times, especially in unfamiliar places."}},
  {"id": "H2", "section": "home", "text": "Check your home for dangers from your child's height.", "says": {"HSE": ["hse-child-proof-home", "hse-my-child-2-5"], "AAP": ["aap-home-safety"], "CPS": ["cps-preschooler-safety"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"AAP": "no age given", "HPB": "no age given"}, "detail": {"HSE": "Get down on your hands and knees and go room by room.", "AAP": "Especially for small things on the floor that your child could swallow."}},
  {"id": "H3", "section": "home", "text": "Check again as your child grows: new skills, like climbing and opening things, bring new dangers.", "says": {"HSE": ["hse-child-proof-home", "hse-my-child-2-5"], "CPS": ["cps-preschooler-safety"], "RCN": ["rcn-home-safety"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"HPB": "no age given"}, "detail": {"HSE": "Put safety measures in place before your child reaches the next stage."}},
  {"id": "H4", "section": "home", "text": "Teach your child about safety.", "says": {"HSE": ["hse-child-proof-home", "hse-my-child-2-5"], "CPS": ["cps-preschooler-safety"], "RCN": ["rcn-home-safety"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"HPB": "no age given"}, "detail": {"HSE": "Clear, simple rules, and lead by example. Rules don't replace supervision: never expect your child to be responsible for their own safety.", "CPS": "Simple rules that you follow yourself. Preschoolers can't always remember rules when they're excited or caught up in play."}},
  {"id": "H5", "section": "home", "text": "Make sure other homes where your child spends time are safe too.", "says": {"HSE": ["hse-child-proof-home", "hse-poison-risks", "hse-my-child-2-5"], "1177": ["se-1177-sakerhet"]}, "safety": true, "detail": {"HSE": "Share safety information with everyone who looks after your child.", "1177": "Other people may keep chemicals and medicines where children can reach them."}},
  {"id": "F1", "section": "falls", "text": "Fit safety gates at the top and bottom of stairs.", "says": {"HSE": ["hse-preventing-falls", "hse-my-child-2-5"], "RCN": ["rcn-indoor-safety", "rcn-falls"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}, "note": "Bodies differ on when to stop using them. Ireland's Health Service Executive says to take them away once your child can climb over them; Raising Children Network says to keep them until your child is very good at walking up and down stairs; the NHS says to carry on until at least 2. The Spanish Paediatric Association recommends them only under 2, because older children are heavy and strong enough to make them unsafe (its page is in the sources for 1 to 3 years)."},
  {"id": "F2", "section": "falls", "text": "Show your child how to go up and down stairs slowly and safely.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-preventing-falls", "hse-my-child-2-5"], "CPS": ["cps-preschooler-safety"]}, "safety": true, "detail": {"NHS": "Don't let them go up and down on their own yet: even 4-year-olds may need help.", "CPS": "Holding the handrail, with the light on."}},
  {"id": "F3", "section": "falls", "text": "Keep stairs and floors clear of toys and other things to trip on.", "says": {"HSE": ["hse-preventing-falls", "hse-my-child-2-5"], "CPS": ["cps-preschooler-safety"]}, "safety": true},
  {"id": "F4", "section": "falls", "text": "Fix TVs, bookcases, chests of drawers and other heavy furniture to the wall, so they can't fall on your child.", "says": {"HSE": ["hse-preventing-falls", "hse-my-child-2-5"], "AAP": ["aap-home-safety"], "RCN": ["rcn-indoor-safety"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"AAP": "no age given", "HNZ": "no age given", "HPB": "no age given"}, "detail": {"HSE": "Don't put a TV on top of a chest of drawers or cabinet: children climb the drawers to reach it."}},
  {"id": "F6", "section": "falls", "text": "Fit window locks, catches or restrictors so your child can't open windows and fall out.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-preventing-falls", "hse-my-child-2-5"], "AAP": ["aap-home-safety"], "RCN": ["rcn-indoor-safety"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"AAP": "no age given", "HNZ": "no age given", "HPB": "no age given"}, "detail": {"HSE": "Choose restrictors you can open without tools, so you can get out in a fire.", "AAP": "Window guards that only an adult or older child can open from inside; a screen won't stop a fall."}},
  {"id": "F7", "section": "falls", "text": "Keep beds, chairs and other furniture away from windows, so your child can't climb up to them.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-preventing-falls", "hse-my-child-2-5"], "AAP": ["aap-home-safety"], "RCN": ["rcn-indoor-safety"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"AAP": "no age given", "HNZ": "no age given"}},
  {"id": "F8", "section": "falls", "text": "Make sure your child can't get onto a balcony without you.", "says": {"HSE": ["hse-preventing-falls", "hse-my-child-2-5"], "RCN": ["rcn-indoor-safety"], "1177": ["se-1177-sakerhet"]}, "safety": true, "detail": {"RCN": "A safety gate at the entrance to the balcony.", "1177": "Make sure your child can't open balcony or patio doors on their own."}},
  {"id": "F8b", "section": "falls", "text": "Keep furniture, plant pots and boxes away from balcony railings, so your child can't climb over.", "says": {"HSE": ["hse-preventing-falls", "hse-my-child-2-5"]}, "safety": true},
  {"id": "F9", "section": "falls", "text": "Don't let your child sleep on the top bunk until they're at least 6.", "says": {"HSE": ["hse-preventing-falls", "hse-my-child-2-5"]}, "safety": true},
  {"id": "F10", "section": "falls", "text": "Don't let your child run around in socks on shiny or wooden floors.", "says": {"HSE": ["hse-preventing-falls", "hse-my-child-2-5"], "AAP": ["aap-home-safety"]}, "safety": true, "range": {"AAP": "no age given"}, "detail": {"HSE": "Well-fitting slippers, or bare feet, are safer indoors."}},
  {"id": "F11", "section": "falls", "text": "Cover sharp corners on furniture with corner guards or pads.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-my-child-2-5"], "AAP": ["aap-home-safety"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"AAP": "no age given", "HNZ": "no age given", "HPB": "no age given"}},
  {"id": "F12", "section": "falls", "text": "Use safety glass or shatter-resistant film on glass doors and low windows.", "says": {"NHS": ["nhs-baby-toddler-safety"], "RCN": ["rcn-indoor-safety"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}, "detail": {"RCN": "Put stickers on glass at your child's eye level.", "HNZ": "Bright stickers at your child's eye level on large areas of glass help."}},
  {"id": "F13", "section": "falls", "text": "Protect your child's fingers from getting caught in doors.", "says": {"NHS": ["nhs-baby-toddler-safety"], "AAP": ["aap-home-safety"], "1177": ["se-1177-sakerhet"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"AAP": "no age given", "HPB": "no age given"}, "detail": {"AAP": "Folding doors can pinch fingers: think about removing them until your child understands how they work.", "1177": "Finger guards for doors.", "HPB": "Door stoppers, and child-proof locks on doors and drawers."}},
  {"id": "F15", "section": "falls", "text": "Keep knives, scissors and other sharp things out of your child's reach.", "says": {"NHS": ["nhs-baby-toddler-safety"], "CPS": ["cps-preschooler-safety"], "RCN": ["rcn-indoor-safety"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"HNZ": "no age given", "HPB": "no age given"}},
  {"id": "F16", "section": "falls", "text": "Use a non-slip mat in the bath or shower.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-sakerhet"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"HPB": "no age given"}},
  {"id": "F14", "section": "falls", "text": "Store ladders out of your child's sight and reach.", "says": {"HSE": ["hse-preventing-falls", "hse-my-child-2-5"]}, "safety": true},
  {"id": "B1", "section": "burns", "text": "Keep your child away from the cooker and other hot things, and watch them closely.", "says": {"HSE": ["hse-my-child-2-5"], "CPS": ["cps-preschooler-safety"], "RCN": ["rcn-burns-prevention", "rcn-home-safety"]}, "safety": true, "detail": {"HSE": "Keep your child away from the cooker when it's in use, and explain why.", "CPS": "Teach your child that an adult needs to be there to use the oven or stove.", "RCN": "Supervision is the only reliable way to prevent burns."}},
  {"id": "B2", "section": "burns", "text": "Keep hot drinks and hot food out of your child's reach.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-water-home", "hse-my-child-2-5"], "CPS": ["cps-preschooler-safety"], "RCN": ["rcn-home-safety"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"HNZ": "no age given", "HPB": "no age given"}, "detail": {"HSE": "A small amount of hot liquid can badly burn a child's face and body."}},
  {"id": "B3", "section": "burns", "text": "Don't hold your child on your lap while you have a hot drink.", "says": {"HSE": ["hse-water-home", "hse-my-child-2-5"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}, "detail": {"HSE": "Or while you're cooking.", "1177": "Or while you eat hot food."}},
  {"id": "B4", "section": "burns", "text": "When cooking, use the back rings first and turn pan handles inwards.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-water-home", "hse-my-child-2-5"], "RCN": ["rcn-burns-prevention"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}},
  {"id": "B5", "section": "burns", "text": "Fit a guard around the hob.", "says": {"HSE": ["hse-water-home"], "RCN": ["rcn-burns-prevention"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HSE": "no age given", "HNZ": "no age given"}},
  {"id": "B6", "section": "burns", "text": "Keep kettle and appliance cords out of reach, so your child can't pull them down.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-water-home", "hse-my-child-2-5"], "RCN": ["rcn-burns-prevention"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}, "detail": {"HSE": "Use a short flex on your kettle.", "RCN": "Use appliances with short cords.", "HNZ": "Kettles with a wide base and a short or curly cord."}},
  {"id": "B7", "section": "burns", "text": "Use placemats instead of tablecloths: a child can pull hot drinks down with the cloth.", "says": {"HSE": ["hse-water-home", "hse-my-child-2-5"], "CPS": ["cps-preschooler-safety"], "RCN": ["rcn-burns-prevention"]}, "safety": true},
  {"id": "B8", "section": "burns", "text": "Keep irons and other hot appliances out of your child's reach.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-my-child-2-5"], "RCN": ["rcn-burns-prevention"], "1177": ["se-1177-sakerhet"]}, "safety": true, "detail": {"RCN": "Do the ironing when your child isn't around.", "1177": "Both while in use and while they cool down."}},
  {"id": "B9", "section": "burns", "text": "Put guards around open fires, stoves and heaters.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-my-child-2-5"], "AAP": ["aap-home-safety"], "RCN": ["rcn-burns-prevention"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"AAP": "no age given", "HNZ": "no age given"}, "detail": {"HSE": "Fireguards should be fixed to the wall.", "RCN": "Securely attached."}},
  {"id": "B10", "section": "burns", "text": "Keep clothes, toys and curtains away from heaters.", "says": {"RCN": ["rcn-burns-prevention"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}, "detail": {"RCN": "At least 1 m away."}},
  {"id": "B11", "section": "burns", "text": "Keep matches and lighters out of your child's reach.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-my-child-2-5"], "RCN": ["rcn-burns-prevention"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}},
  {"id": "B12", "section": "burns", "text": "Fit smoke alarms.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-my-child-2-5"], "AAP": ["aap-home-safety"], "RCN": ["rcn-indoor-safety"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"AAP": "no age given", "HNZ": "no age given"}, "detail": {"NHS": "On every level of your home; test them at least every month.", "HSE": "In the hall and landing, and ideally one in every room.", "AAP": "At least one on every level and outside bedrooms; check them monthly.", "HNZ": "Recommended in all bedrooms."}},
  {"id": "B13", "section": "burns", "text": "Make a fire escape plan and practise it.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-my-child-2-5"], "AAP": ["aap-home-safety"], "RCN": ["rcn-burns-prevention"]}, "safety": true, "range": {"AAP": "no age given"}},
  {"id": "B14", "section": "burns", "text": "Check the bath water temperature before your child gets in.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-water-home", "hse-my-child-2-5"], "1177": ["se-1177-sakerhet"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"HPB": "no age given"}, "detail": {"HSE": "With your elbow or a bath thermometer: 37 to 38°C.", "1177": "About 37°C.", "HPB": "Also before turning a shower on your child."}},
  {"id": "B15", "section": "burns", "text": "Keep hot tap water at about 50°C or less.", "says": {"HSE": ["hse-burns-liquids"], "CPS": ["cps-keep-child-safe"], "RCN": ["rcn-indoor-safety"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HSE": "no age given", "CPS": "no age given", "HNZ": "no age given"}, "note": "This is the tap, not the bath: bath water should be about 37°C. KidsHealth (New Zealand) gives a higher limit for the tap, 50 to 55°C."},
  {"id": "B16", "section": "burns", "text": "Cover electrical sockets that aren't in use.", "says": {"AAP": ["aap-home-safety"], "CPS": ["cps-preschooler-safety"], "RCN": ["rcn-indoor-safety"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"AAP": "no age given", "HNZ": "no age given", "HPB": "no age given"}},
  {"id": "B17", "section": "burns", "text": "Keep a close eye on your child near barbecues.", "says": {"RCN": ["rcn-burns-prevention"], "1177": ["se-1177-sakerhet"]}, "safety": true, "detail": {"RCN": "Including while it heats up and cools down: some stay hot for hours."}},
  {"id": "B18", "section": "burns", "text": "Choose nightwear labelled as low fire risk.", "says": {"RCN": ["rcn-burns-prevention"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}},
  {"id": "B19", "section": "burns", "text": "Run the cold water first, then add the hot.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-water-home", "hse-my-child-2-5"], "CPS": ["cps-preschooler-safety"]}, "safety": true, "detail": {"NHS": "At bath time.", "HSE": "When running a bath.", "CPS": "Teach your child to turn the cold tap on first when washing their hands."}},
  {"id": "B20", "section": "burns", "text": "Take care with candles and other open flames around your child.", "says": {"HSE": ["hse-my-child-2-5"], "RCN": ["rcn-burns-prevention"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}, "detail": {"HSE": "Avoid using candles while your child is indoors.", "RCN": "Always supervise your child carefully around naked flames.", "HNZ": "Keep candles out of reach."}},
  {"id": "B21", "section": "burns", "text": "Don't leave a heater on in your child's bedroom once they're in bed.", "says": {"RCN": ["rcn-burns-prevention"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}, "detail": {"HNZ": "Bar heaters, or heaters without a thermostat."}},
  {"id": "B23", "section": "burns", "text": "Make sure heaters can't tip over.", "says": {"RCN": ["rcn-burns-prevention"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}, "detail": {"RCN": "Brace or support gas heaters on patios."}},
  {"id": "B24", "section": "burns", "text": "Check whether radiators and heaters get hot enough to burn.", "says": {"AAP": ["aap-home-safety"], "1177": ["se-1177-sakerhet"]}, "safety": true, "range": {"AAP": "no age given"}, "detail": {"AAP": "They may need screening too."}},
  {"id": "B22", "section": "burns", "text": "Keep a fire blanket or fire extinguisher in the kitchen.", "says": {"HSE": ["hse-my-child-2-5"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}},
  {"id": "B25", "section": "burns", "text": "Chip pans are a fire risk: think about another way of cooking.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-my-child-2-5"]}, "safety": true, "detail": {"NHS": "If you use one, never fill it more than one-third full of oil; or use a deep fat fryer."}},
  {"id": "B26", "section": "burns", "text": "Never overload electrical sockets.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-my-child-2-5"]}, "safety": true},
  {"id": "P1", "section": "poisons", "text": "Keep medicines and household chemicals out of your child's reach and sight, up high or locked away.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-child-proof-home", "hse-poison-risks", "hse-chemicals", "hse-my-child-2-5"], "AAP": ["aap-home-safety"], "CPS": ["cps-preschooler-safety"], "RCN": ["rcn-indoor-safety", "rcn-home-safety"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"AAP": "no age given", "HNZ": "no age given", "HPB": "no age given"}, "detail": {"HSE": "In a high, locked cupboard.", "RCN": "In a cupboard at least 1.5 m high with child-resistant locks."}},
  {"id": "P2", "section": "poisons", "text": "Child-resistant caps aren't child-proof: still keep medicines and chemicals out of reach.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-child-proof-home", "hse-chemicals", "hse-my-child-2-5"], "AAP": ["aap-home-safety"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"AAP": "no age given", "HNZ": "no age given"}},
  {"id": "P3", "section": "poisons", "text": "Keep chemicals in their original containers, never in drink bottles.", "says": {"HSE": ["hse-poison-risks", "hse-chemicals", "hse-my-child-2-5"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"HNZ": "no age given", "HPB": "no age given"}},
  {"id": "P4", "section": "poisons", "text": "Store laundry and dishwasher pods and tablets out of your child's reach and sight.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-poison-risks", "hse-my-child-2-5"], "CPS": ["cps-preschooler-safety"], "1177": ["se-1177-sakerhet"]}, "safety": true, "detail": {"HSE": "Their bright colours attract children."}},
  {"id": "P5", "section": "poisons", "text": "Keep button batteries out of your child's reach.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-poison-risks", "hse-my-child-2-5"], "AAP": ["aap-home-safety"]}, "safety": true, "range": {"AAP": "no age given"}, "detail": {"HSE": "Make sure battery covers on toys and other things are secure. A swallowed button battery can badly burn a child's insides.", "AAP": "Swallowed or breathed in, they can quickly cause life-threatening damage."}},
  {"id": "P6", "section": "poisons", "text": "If you think your child has swallowed a button battery, or put one in their nose or ear, go to an emergency department straight away.", "says": {"NHS": ["nhs-child-accident"], "HSE": ["hse-poison-risks", "hse-my-child-2-5"], "AAP": ["aap-poison-prevention"], "CPS": ["cps-preschooler-safety", "cps-keep-child-safe"], "KH": ["kidshealth-poisoning"]}, "safety": true, "range": {"NHS": "no age given", "AAP": "no age given", "KH": "no age given"}, "detail": {"NHS": "If they've swallowed one, you can also call 999."}, "note": "In Australia, Raising Children Network says that if your child swallows one, call the Poisons Information Centre on 131 126 for advice, or go to an emergency department if you can't make the call."},
  {"id": "P20", "section": "poisons", "text": "If you think your child has swallowed something poisonous, call your poisons centre straight away.", "says": {"HSE": ["hse-poison-risks", "hse-my-child-2-5"], "AAP": ["aap-emergency-services"], "RCN": ["rcn-household-poisons"], "1177": ["se-1177-sakerhet"], "KH": ["kidshealth-poisoning"]}, "safety": true, "range": {"AAP": "no age given", "KH": "no age given"}, "detail": {"HSE": "In Ireland, the Public Poisons Information Helpline is (01) 809 2166, open 8am to 10pm. At other times contact a GP or hospital, or call 112 or 999 in an emergency.", "AAP": "In the US, 1-800-222-1222, even if your child has no symptoms.", "RCN": "In Australia, 131 126. Don't wait for symptoms.", "1177": "In Sweden, if it's urgent, call 112 and ask for the Poisons Information Centre.", "KH": "In New Zealand, 0800 764 766, open 24 hours a day."}, "note": "In an emergency, call your emergency number first, not the poisons centre: KidsHealth (New Zealand) and the American Academy of Pediatrics say on their pages when to do that. In the UK, the NHS says to call 999 if your child has swallowed a poison or too much medicine. In Canada, the number for poison centres is 1-844-764-7669, says the Canadian Paediatric Society."},
  {"id": "P7", "section": "poisons", "text": "Keep alcohol locked away: even a small amount can harm a young child.", "says": {"HSE": ["hse-poison-risks"], "AAP": ["aap-home-safety"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}, "detail": {"AAP": "Empty unfinished drinks straight away."}},
  {"id": "P8", "section": "poisons", "text": "Keep vapes, refills and other nicotine products out of your child's reach and sight.", "says": {"HSE": ["hse-poison-risks", "hse-my-child-2-5"], "AAP": ["aap-home-safety"]}, "safety": true, "range": {"AAP": "no age given"}},
  {"id": "P9", "section": "poisons", "text": "Check for poisonous plants in your home and garden: remove them or keep them out of reach.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-poison-risks", "hse-my-child-2-5"], "AAP": ["aap-home-safety"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"AAP": "no age given", "HNZ": "no age given"}, "detail": {"AAP": "You may want to go without house plants for a while, or at least keep them out of reach."}},
  {"id": "P10", "section": "poisons", "text": "Teach your child to check with an adult before eating or drinking anything they find.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-poison-risks"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HSE": "no age given", "HNZ": "no age given"}, "detail": {"HSE": "But don't expect them to do it."}},
  {"id": "P10c", "section": "poisons", "text": "Teach your child to ask an adult before opening bottles or containers.", "says": {"CPS": ["cps-preschooler-safety"]}, "safety": true},
  {"id": "P11", "section": "poisons", "text": "Teach your child that hazard symbols mean danger: stay away, and come and tell you.", "says": {"CPS": ["cps-preschooler-safety"]}, "safety": true},
  {"id": "P12", "section": "poisons", "text": "Fit carbon monoxide alarms.", "says": {"HSE": ["hse-poison-risks", "hse-my-child-2-5"], "AAP": ["aap-home-safety"]}, "safety": true, "range": {"AAP": "no age given"}, "detail": {"HSE": "In every room, or in every room with a fuel-burning appliance (the HSE's book).", "AAP": "At least one on every level and outside bedrooms."}},
  {"id": "P13", "section": "poisons", "text": "Keep handbags, your own and visitors', out of your child's reach: they may hold medicines.", "says": {"HSE": ["hse-child-proof-home", "hse-my-child-2-5"], "AAP": ["aap-home-safety"], "1177": ["se-1177-sakerhet"]}, "safety": true, "range": {"AAP": "no age given"}},
  {"id": "P14", "section": "poisons", "text": "Don't call medicines or vitamins 'sweets'.", "says": {"HSE": ["hse-poison-risks", "hse-my-child-2-5"]}, "safety": true},
  {"id": "P15", "section": "poisons", "text": "Don't take medicines in front of your child: children copy adults.", "says": {"HSE": ["hse-poison-risks"]}, "safety": true, "range": {"HSE": "no age given"}},
  {"id": "C1", "section": "choking", "text": "Keep small objects your child could choke on out of reach.", "says": {"HSE": ["hse-my-child-2-5"], "AAP": ["aap-home-safety"], "RCN": ["rcn-indoor-safety"], "1177": ["se-1177-sakerhet"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"AAP": "no age given", "HPB": "no age given"}},
  {"id": "C2", "section": "choking", "text": "Teach your child to keep small toys away from younger children.", "says": {"CPS": ["cps-preschooler-safety"]}, "safety": true, "detail": {"CPS": "Anything small enough to fit inside an empty toilet roll."}},
  {"id": "C3", "section": "choking", "text": "Your child should sit down to eat: walking or running around while eating raises the risk of choking.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-my-child-2-5"], "RCN": ["rcn-family-meals-tips"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}, "detail": {"NHS": "Stay with your child while they eat.", "HSE": "Always supervise your child while they eat."}},
  {"id": "C11", "section": "choking", "text": "Prepare food so your child can chew and swallow it safely.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-sakerhet"]}, "safety": true, "detail": {"HSE": "Cut grapes, cherry tomatoes and similar-sized foods into quarters lengthways or smaller."}},
  {"id": "C4", "section": "choking", "text": "Don't give your child whole or chopped nuts, or hard sweets: they can choke on them.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-my-child-2-5", "hse-food-choking"], "HNZ": ["healthnz-he7012"]}, "safety": true, "detail": {"NHS": "Its page names whole nuts.", "HSE": "Crush or grind nuts. Marshmallows, popcorn and chewing gum aren't safe either."}, "note": "Bodies differ on how long to wait. Ireland's Health Service Executive and Health New Zealand say until 5. Raising Children Network says until 4, once a child has molars, and the American Academy of Pediatrics says 4 or older, depending on the child. 1177 also names nuts and sweets as things a child can choke on."},
  {"id": "C5", "section": "choking", "text": "Keep blind and curtain cords out of reach, or choose blinds and curtains without cords: they can strangle.", "says": {"HSE": ["hse-my-child-2-5"], "AAP": ["aap-home-safety"], "RCN": ["rcn-indoor-safety"], "1177": ["se-1177-sakerhet"]}, "safety": true, "range": {"AAP": "no age given"}, "detail": {"RCN": "Cords shorter than 5 cm, or wrapped around a cleat at least 1.6 m above the floor."}},
  {"id": "C6", "section": "choking", "text": "Keep plastic bags out of reach: they can suffocate a child.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-my-child-2-5"], "AAP": ["aap-home-safety"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"AAP": "no age given", "HNZ": "no age given", "HPB": "no age given"}},
  {"id": "C7", "section": "choking", "text": "Don't let your child play with string, cords or ropes: they can strangle.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-my-child-2-5"], "1177": ["se-1177-sakerhet"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"HPB": "no age given"}},
  {"id": "C8", "section": "choking", "text": "Choose toys that suit your child's age.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-sakerhet"]}, "safety": true, "detail": {"HSE": "With the CE mark.", "1177": "With the CE mark."}},
  {"id": "C10", "section": "choking", "text": "Check toys now and then for loose small parts.", "says": {"HSE": ["hse-my-child-2-5"], "1177": ["se-1177-sakerhet"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"HPB": "no age given"}, "detail": {"HSE": "Throw away broken toys."}},
  {"id": "C19", "section": "choking", "text": "Balloons can choke a child: keep burst pieces, and balloons that aren't blown up, away from yours.", "says": {"HSE": ["hse-non-food-choking", "hse-my-child-2-5"], "CPS": ["cps-keep-child-safe"], "RCN": ["rcn-strangulation"]}, "safety": true, "range": {"CPS": "no age given"}, "detail": {"CPS": "Choose foil balloons instead of latex.", "RCN": "Don't let your child suck or chew any balloon, blown up or not. Choose foil ones."}, "note": "A blown-up balloon isn't a toy either: Ireland's Health Service Executive says to always supervise your child around them."},
  {"id": "C9", "section": "choking", "text": "Only adults should blow up balloons.", "says": {"HSE": ["hse-my-child-2-5", "hse-non-food-choking"]}, "safety": true, "detail": {"HSE": "Children as old as 12 have choked on a balloon they were blowing up."}},
  {"id": "C12", "section": "choking", "text": "Keep small magnets and magnetic toys away from your child.", "says": {"NHS": ["nhs-baby-toddler-safety"], "CPS": ["cps-preschooler-safety"]}, "safety": true, "detail": {"CPS": "Magnets small enough to swallow, even toy ones, can be extremely dangerous."}},
  {"id": "W6", "section": "water", "text": "Young children can drown quickly and silently, in very little water.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-water-home", "hse-my-child-2-5"], "CPS": ["cps-water-safety"], "RCN": ["rcn-water-safety"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"CPS": "no age given", "HNZ": "no age given"}},
  {"id": "W7", "section": "water", "text": "Stay with your child and watch them whenever they're in or near water.", "says": {"HSE": ["hse-my-child-2-5"], "CPS": ["cps-water-safety"], "RCN": ["rcn-home-safety", "rcn-water-safety"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-parenting-3-5"]}, "safety": true, "range": {"CPS": "no age given", "HNZ": "no age given"}},
  {"id": "W3", "section": "water", "text": "Stay within arm's reach of your child near water.", "says": {"HSE": ["hse-water-outside", "hse-my-child-2-5"], "RCN": ["rcn-indoor-safety", "rcn-water-safety"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "detail": {"1177": "Close enough to grab your child if they lose their balance."}},
  {"id": "W4", "section": "water", "text": "Give your child your full attention near water: not your phone, reading or chores.", "says": {"RCN": ["rcn-water-safety"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"HPB": "no age given"}},
  {"id": "W1", "section": "water", "text": "Never leave your child alone in the bath, even for a moment.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-water-home", "hse-my-child-2-5"], "AAP": ["aap-water-toddlers"], "CPS": ["cps-water-safety"], "RCN": ["rcn-indoor-safety", "rcn-water-safety"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"CPS": "no age given", "HNZ": "no age given"}, "detail": {"AAP": "Children shouldn't bathe alone until at least 6.", "RCN": "Supervise in the bath until at least 5.", "HNZ": "If you have to leave, take your child with you."}},
  {"id": "W2", "section": "water", "text": "Don't leave an older child to watch a young child in or near water.", "says": {"HSE": ["hse-water-home", "hse-water-outside"], "AAP": ["aap-water-toddlers"], "CPS": ["cps-water-safety"], "RCN": ["rcn-water-safety"]}, "safety": true, "range": {"HSE": "no age given", "CPS": "no age given"}},
  {"id": "W5", "section": "water", "text": "Empty baths, buckets and paddling pools as soon as you've finished with them.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-water-home", "hse-water-outside", "hse-my-child-2-5"], "CPS": ["cps-water-safety"], "RCN": ["rcn-water-safety"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"CPS": "no age given", "HNZ": "no age given"}},
  {"id": "W8", "section": "water", "text": "Make sure a fence and a locked or self-closing gate keep your child away from any swimming pool.", "says": {"HSE": ["hse-water-outside", "hse-my-child-2-5"], "CPS": ["cps-water-safety"], "RCN": ["rcn-water-safety"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"CPS": "no age given", "HNZ": "no age given"}, "detail": {"CPS": "Fenced on all 4 sides, with a self-closing, self-latching gate.", "RCN": "In most of Australia, the law requires a fence for pools and spas 30 cm deep or more. Move anything your child could climb to get over it."}},
  {"id": "W9", "section": "water", "text": "Cover spa pools and hot tubs with a lockable lid.", "says": {"CPS": ["cps-water-safety"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"CPS": "no age given", "HNZ": "no age given"}},
  {"id": "W10", "section": "water", "text": "Fence off, cover or empty garden ponds and water features.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-water-outside", "hse-my-child-2-5"], "RCN": ["rcn-water-safety"]}, "safety": true, "detail": {"RCN": "Until your child is at least 5."}},
  {"id": "W11", "section": "water", "text": "Keep bathroom and toilet doors closed, so your child can't get in on their own.", "says": {"HSE": ["hse-water-home"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HSE": "no age given", "HNZ": "no age given"}},
  {"id": "W12", "section": "water", "text": "Teach your child never to go into or near water without an adult.", "says": {"CPS": ["cps-preschooler-safety"], "RCN": ["rcn-water-safety"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-child-safe-home"]}, "safety": true, "range": {"HNZ": "no age given", "HPB": "no age given"}, "detail": {"RCN": "Rules aren't enough on their own: children forget them when they're distracted by play."}},
  {"id": "W13", "section": "water", "text": "Swimming lessons don't make a child safe in water: they still need you watching.", "says": {"HSE": ["hse-water-outside"], "CPS": ["cps-water-safety"], "RCN": ["rcn-water-safety"]}, "safety": true, "range": {"HSE": "no age given", "CPS": "no age given"}},
  {"id": "W14", "section": "water", "text": "Lifeguards don't replace your own supervision.", "says": {"HSE": ["hse-water-outside", "hse-my-child-2-5"], "RCN": ["rcn-water-safety"]}, "safety": true},
  {"id": "W15", "section": "water", "text": "Armbands and other swim aids don't replace watching your child.", "says": {"HSE": ["hse-my-child-2-5"], "CPS": ["cps-water-safety"]}, "safety": true, "range": {"CPS": "no age given"}, "note": "The HSE's book says to choose armbands with an approved safety mark that fit properly; the CPS says water wings and swim toys are not safety devices."},
  {"id": "W16", "section": "water", "text": "Help your child get used to water from an early age.", "says": {"HSE": ["hse-water-outside", "hse-my-child-2-5"], "CPS": ["cps-water-safety"], "RCN": ["rcn-water-safety"]}, "safety": true, "range": {"CPS": "no age given"}, "detail": {"HSE": "Introduce your child to swimming as early as possible.", "CPS": "Under 4, choose swimming classes that build water confidence.", "RCN": "Teach your child to swim and to be safe around water from a young age."}, "note": "Bodies differ on when children can learn to swim: Raising Children Network says many children can learn by 4 to 5; the CPS says most can't swim on their own until at least 4 and aren't competent swimmers until 6 or 7; the HSE cites the WHO's advice of formal swimming lessons from age 6; the AAP's toddler page says lessons can start after the first birthday, depending on readiness."},
  {"id": "W17", "section": "water", "text": "Your child should wear a well-fitting, approved life jacket on a boat.", "says": {"HSE": ["hse-water-outside"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HSE": "no age given", "HNZ": "no age given"}, "detail": {"1177": "Also when playing by water or on jetties."}},
  {"id": "W18", "section": "water", "text": "At the beach, choose one with lifeguards, and swim between the flags.", "says": {"HSE": ["hse-water-outside"], "RCN": ["rcn-water-safety"]}, "safety": true, "range": {"HSE": "no age given"}, "detail": {"HSE": "Between the flags that are half red and half yellow."}},
  {"id": "W19", "section": "water", "text": "Don't let your child stay in cold water for too long.", "says": {"HSE": ["hse-water-outside"], "RCN": ["rcn-water-safety"]}, "safety": true, "range": {"HSE": "no age given"}},
  {"id": "K1", "section": "car", "text": "Strap your child into a car seat or booster seat for every car journey, however short.", "says": {"HSE": ["hse-car-seats", "hse-my-child-2-5"], "RCN": ["rcn-car-seats"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}, "detail": {"HSE": "Irish law: the right seat for any child under 150 cm or 36 kg.", "RCN": "Australian law: a child car seat until at least 7.", "1177": "Every child shorter than 135 to 140 cm.", "HNZ": "New Zealand law: a child restraint until the seventh birthday, and safest until 148 cm tall."}},
  {"id": "K2", "section": "car", "text": "Choose a car seat that suits your child's size and weight.", "says": {"HSE": ["hse-car-seats"], "RCN": ["rcn-car-seats"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HSE": "no age given", "HNZ": "no age given"}},
  {"id": "K16", "section": "car", "text": "Use an approved car seat that meets safety standards.", "says": {"HSE": ["hse-car-seats", "hse-my-child-2-5"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}, "detail": {"HSE": "Look for the E-Mark label."}},
  {"id": "K3", "section": "car", "text": "Keep your child in each type of seat until they've outgrown it: don't move them up early.", "says": {"AAP": ["aap-forward-facing-seats"], "RCN": ["rcn-car-seats"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}},
  {"id": "K4", "section": "car", "text": "Keep your child facing backwards in the car for as long as their seat allows.", "says": {"HSE": ["hse-my-child-2-5"], "AAP": ["aap-forward-facing-seats"], "RCN": ["rcn-car-seats"], "1177": ["se-1177-sakerhet"]}, "safety": true, "detail": {"HSE": "Extended rear-facing seats fit children from 9 to 25 kg.", "AAP": "Move to a forward-facing seat only once your child outgrows the rear-facing seat's weight or height limit.", "RCN": "Until their shoulders reach the seat's top shoulder-height marker.", "1177": "Until at least 4 to 5 years."}},
  {"id": "K5", "section": "car", "text": "Use a seat with a built-in harness until at least age 4.", "says": {"AAP": ["aap-forward-facing-seats"], "RCN": ["rcn-car-seats"]}, "safety": true, "detail": {"AAP": "And for as long as possible.", "RCN": "The minimum under Australian law."}},
  {"id": "K6", "section": "car", "text": "When your child outgrows their seat, move to a booster seat, which helps the adult seat belt fit.", "says": {"HSE": ["hse-car-seats"], "RCN": ["rcn-car-seats"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HSE": "no age given", "HNZ": "no age given"}, "detail": {"1177": "A booster seat or cushion from about 4 to 5 years until 10 to 12.", "HNZ": "The diagonal belt should cross the shoulder, not the neck, and the lap belt sit low on the thighs."}},
  {"id": "K7", "section": "car", "text": "The back seat is the safest place for your child.", "says": {"HSE": ["hse-car-seats", "hse-my-child-2-5"], "AAP": ["aap-forward-facing-seats"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}, "note": "1177 (Sweden) says child seats can go in the back or the front, with the front passenger airbag switched off."},
  {"id": "K8", "section": "car", "text": "Never put a rear-facing seat in the front where there is an active airbag.", "says": {"HSE": ["hse-car-seats", "hse-my-child-2-5"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}, "detail": {"1177": "Switch off the passenger airbag for any child seat, and for a child under 140 cm on a booster."}},
  {"id": "K9", "section": "car", "text": "Install the car seat exactly as its instructions say.", "says": {"HSE": ["hse-car-seats"], "AAP": ["aap-forward-facing-seats"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HSE": "no age given", "HNZ": "no age given"}, "detail": {"HSE": "Get expert help: Ireland's road safety authority says 4 in 5 child car seats aren't fitted correctly."}},
  {"id": "K11", "section": "car", "text": "Make sure the harness fits snugly.", "says": {"HSE": ["hse-car-seats", "hse-my-child-2-5"], "AAP": ["aap-forward-facing-seats"]}, "safety": true, "detail": {"HSE": "Only two fingers between the harness and your child; blankets, not bulky jackets."}},
  {"id": "K12", "section": "car", "text": "Don't use a second-hand car seat unless you know its history.", "says": {"HSE": ["hse-car-seats", "hse-my-child-2-5"]}, "safety": true},
  {"id": "K13", "section": "car", "text": "Replace a car seat that has been in a crash.", "says": {"HSE": ["hse-car-seats"], "1177": ["se-1177-sakerhet"]}, "safety": true, "range": {"HSE": "no age given"}, "detail": {"HSE": "Don't use one that has been in a crash: it may be damaged even if the damage can't be seen.", "1177": "Replace both the seat belt and the child seat."}},
  {"id": "K19", "section": "car", "text": "If your child has to ride in the front, move the seat as far back as possible.", "says": {"HSE": ["hse-my-child-2-5"], "AAP": ["aap-forward-facing-seats"]}, "safety": true, "detail": {"AAP": "Only if absolutely necessary, in a forward-facing seat with a harness, away from the airbag."}},
  {"id": "K14", "section": "car", "text": "Never hold your child on your lap in a car.", "says": {"HSE": ["hse-car-seats"]}, "safety": true, "range": {"HSE": "no age given"}},
  {"id": "K15", "section": "car", "text": "Never leave your child alone in a parked car, even for a short time.", "says": {"NHS": ["nhs-safety-in-the-sun"], "HSE": ["hse-my-child-2-5"]}, "safety": true, "detail": {"NHS": "A parked car can get hot very quickly."}},
  {"id": "K18", "section": "car", "text": "Keep the car locked and car keys out of your child's reach.", "says": {"HSE": ["hse-child-proof-home", "hse-my-child-2-5"]}, "safety": true},
  {"id": "K17", "section": "car", "text": "Know where your child is when a car is moving on your driveway.", "says": {"HSE": ["hse-my-child-2-5"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}, "detail": {"HSE": "Inside, in an adult's arms, or holding an adult's hand.", "HNZ": "Check the driveway is clear before you drive out."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "home", theme: "safety", title: "Around the home", intro: "Most bodies' home safety pages give no age range, or cover babies to school-age children. Playgrounds, trampolines, bikes, scooters and roads are under Safety at play. Learning first aid, a first aid kit and emergency numbers are under First aid." },
  { id: "falls", theme: "safety", title: "Falls, bumps and cuts" },
  { id: "burns", theme: "safety", title: "Burns, scalds and fire" },
  { id: "poisons", theme: "safety", title: "Medicines, chemicals and batteries" },
  { id: "choking", theme: "safety", title: "Choking, cords and plastic bags" },
  { id: "water", theme: "safety", title: "Water" },
  { id: "car", theme: "safety", title: "In the car" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 3–5 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "home-safety", title: "Safety at home and in the car", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [36, 60];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "H1": {"HSE": [[24, 60], null], "CPS": [[36, 60]], "RCN": [[0, 96]], "1177": [[0, 72]], "HNZ": [[36, 60]]},
  "H2": {"HSE": [[24, 60], null], "AAP": [null], "CPS": [[36, 60]], "HPB": [null]},
  "H3": {"HSE": [[24, 60], null], "CPS": [[36, 60]], "RCN": [[0, 96]], "HPB": [null]},
  "H4": {"HSE": [[24, 60], null], "CPS": [[36, 60]], "RCN": [[0, 96]], "HPB": [null]},
  "H5": {"HSE": [[24, 60], null], "1177": [[0, 72]]},
  "F1": {"HSE": [[12, 60], [24, 60]], "RCN": [[0, 60], [0, 96]], "1177": [[0, 72]], "HNZ": [null]},
  "F2": {"NHS": [[0, 60]], "HSE": [[12, 60], [24, 60]], "CPS": [[36, 60]]},
  "F3": {"HSE": [[12, 60], [24, 60]], "CPS": [[36, 60]]},
  "F4": {"HSE": [[12, 60], [24, 60]], "AAP": [null], "RCN": [[0, 96]], "1177": [[0, 72]], "HNZ": [null], "HPB": [null]},
  "F6": {"NHS": [[0, 60]], "HSE": [[12, 60], [24, 60]], "AAP": [null], "RCN": [[0, 96]], "1177": [[0, 72]], "HNZ": [null], "HPB": [null]},
  "F7": {"NHS": [[0, 60]], "HSE": [[12, 60], [24, 60]], "AAP": [null], "RCN": [[0, 96]], "HNZ": [null]},
  "F8": {"HSE": [[12, 60], [24, 60]], "RCN": [[0, 96]], "1177": [[0, 72]]},
  "F8b": {"HSE": [[12, 60], [24, 60]]},
  "F9": {"HSE": [[12, 60], [24, 60]]},
  "F10": {"HSE": [[12, 60], [24, 60]], "AAP": [null]},
  "F11": {"NHS": [[0, 60]], "HSE": [[24, 60]], "AAP": [null], "1177": [[0, 72]], "HNZ": [null], "HPB": [null]},
  "F12": {"NHS": [[0, 60]], "RCN": [[0, 96]], "HNZ": [null]},
  "F13": {"NHS": [[0, 60]], "AAP": [null], "1177": [[0, 72]], "HPB": [null]},
  "F15": {"NHS": [[0, 60]], "CPS": [[36, 60]], "RCN": [[0, 96]], "1177": [[0, 72]], "HNZ": [null], "HPB": [null]},
  "F16": {"HSE": [[24, 60]], "1177": [[0, 72]], "HPB": [null]},
  "F14": {"HSE": [[12, 60], [24, 60]]},
  "B1": {"HSE": [[24, 60]], "CPS": [[36, 60]], "RCN": [[0, 96], [0, 132]]},
  "B2": {"NHS": [[0, 60]], "HSE": [[24, 60], null], "CPS": [[36, 60]], "RCN": [[0, 96]], "1177": [[0, 72]], "HNZ": [null], "HPB": [null]},
  "B3": {"HSE": [[24, 60], null], "1177": [[0, 72]], "HNZ": [null]},
  "B4": {"NHS": [[0, 60]], "HSE": [[24, 60], null], "RCN": [[0, 132]], "HNZ": [null]},
  "B5": {"HSE": [null], "RCN": [[0, 132]], "1177": [[0, 72]], "HNZ": [null]},
  "B6": {"NHS": [[0, 60]], "HSE": [[24, 60], null], "RCN": [[0, 132]], "1177": [[0, 72]], "HNZ": [null]},
  "B7": {"HSE": [[24, 60], null], "CPS": [[36, 60]], "RCN": [[0, 132]]},
  "B8": {"NHS": [[0, 60]], "HSE": [[24, 60]], "RCN": [[0, 132]], "1177": [[0, 72]]},
  "B9": {"NHS": [[0, 60]], "HSE": [[24, 60]], "AAP": [null], "RCN": [[0, 132]], "HNZ": [null]},
  "B10": {"RCN": [[0, 132]], "HNZ": [null]},
  "B11": {"NHS": [[0, 60]], "HSE": [[24, 60]], "RCN": [[0, 132]], "1177": [[0, 72]], "HNZ": [null]},
  "B12": {"NHS": [[0, 60]], "HSE": [[24, 60]], "AAP": [null], "RCN": [[0, 96]], "HNZ": [null]},
  "B13": {"NHS": [[0, 60]], "HSE": [[24, 60]], "AAP": [null], "RCN": [[0, 132]]},
  "B14": {"NHS": [[0, 60]], "HSE": [[24, 60], null], "1177": [[0, 72]], "HPB": [null]},
  "B15": {"HSE": [null], "CPS": [null], "RCN": [[0, 96]], "HNZ": [null]},
  "B16": {"AAP": [null], "CPS": [[36, 60]], "RCN": [[0, 96]], "1177": [[0, 72]], "HNZ": [null], "HPB": [null]},
  "B17": {"RCN": [[0, 132]], "1177": [[0, 72]]},
  "B18": {"RCN": [[0, 132]], "HNZ": [null]},
  "B19": {"NHS": [[0, 60]], "HSE": [[24, 60], null], "CPS": [[36, 60]]},
  "B20": {"HSE": [[24, 60]], "RCN": [[0, 132]], "HNZ": [null]},
  "B21": {"RCN": [[0, 132]], "HNZ": [null]},
  "B23": {"RCN": [[0, 132]], "HNZ": [null]},
  "B24": {"AAP": [null], "1177": [[0, 72]]},
  "B22": {"HSE": [[24, 60]], "HNZ": [null]},
  "B25": {"NHS": [[0, 60]], "HSE": [[24, 60]]},
  "B26": {"NHS": [[0, 60]], "HSE": [[24, 60]]},
  "P1": {"NHS": [[0, 60]], "HSE": [[24, 60], null], "AAP": [null], "CPS": [[36, 60]], "RCN": [[0, 96]], "1177": [[0, 72]], "HNZ": [null], "HPB": [null]},
  "P2": {"NHS": [[0, 60]], "HSE": [[24, 60], null], "AAP": [null], "HNZ": [null]},
  "P3": {"HSE": [[24, 60], null], "HNZ": [null], "HPB": [null]},
  "P4": {"NHS": [[0, 60]], "HSE": [[24, 60], null], "CPS": [[36, 60]], "1177": [[0, 72]]},
  "P5": {"NHS": [[0, 60]], "HSE": [[24, 60], null], "AAP": [null]},
  "P6": {"NHS": [null], "HSE": [[24, 60], null], "AAP": [null], "CPS": [[36, 60], null], "KH": [null]},
  "P20": {"HSE": [[24, 60], null], "AAP": [null], "RCN": [[0, 144]], "1177": [[0, 72]], "KH": [null]},
  "P7": {"HSE": [null], "AAP": [null]},
  "P8": {"HSE": [[24, 60], null], "AAP": [null]},
  "P9": {"NHS": [[0, 60]], "HSE": [[24, 60], null], "AAP": [null], "HNZ": [null]},
  "P10": {"NHS": [[0, 60]], "HSE": [null], "HNZ": [null]},
  "P10c": {"CPS": [[36, 60]]},
  "P11": {"CPS": [[36, 60]]},
  "P12": {"HSE": [[24, 60], null], "AAP": [null]},
  "P13": {"HSE": [[24, 60], null], "AAP": [null], "1177": [[0, 72]]},
  "P14": {"HSE": [[24, 60], null]},
  "P15": {"HSE": [null]},
  "C1": {"HSE": [[24, 60]], "AAP": [null], "RCN": [[0, 96]], "1177": [[0, 72]], "HPB": [null]},
  "C2": {"CPS": [[36, 60]]},
  "C3": {"NHS": [[0, 60]], "HSE": [[24, 60]], "RCN": [[24, 216]], "1177": [[0, 72]], "HNZ": [null]},
  "C11": {"HSE": [[24, 60]], "1177": [[0, 72]]},
  "C4": {"NHS": [[0, 60]], "HSE": [[0, 60], [24, 60]], "HNZ": [[0, 60], null]},
  "C5": {"HSE": [[24, 60]], "AAP": [null], "RCN": [[0, 96]], "1177": [[0, 72]]},
  "C6": {"NHS": [[0, 60]], "HSE": [[24, 60]], "AAP": [null], "1177": [[0, 72]], "HNZ": [null], "HPB": [null]},
  "C7": {"NHS": [[0, 60]], "HSE": [[24, 60]], "1177": [[0, 72]], "HPB": [null]},
  "C8": {"HSE": [[24, 60]], "1177": [[0, 72]]},
  "C10": {"HSE": [[24, 60]], "1177": [[0, 72]], "HPB": [null]},
  "C19": {"HSE": [[24, 60], null], "CPS": [null], "RCN": [[0, 72]]},
  "C9": {"HSE": [[24, 60], null]},
  "C12": {"NHS": [[0, 60]], "CPS": [[36, 60]]},
  "W6": {"NHS": [[0, 60]], "HSE": [[24, 60], null], "CPS": [null], "RCN": [[0, 96]], "1177": [[0, 72]], "HNZ": [null]},
  "W7": {"HSE": [[24, 60]], "CPS": [null], "RCN": [[0, 96]], "1177": [[0, 72]], "HNZ": [null], "KH": [[36, 60]]},
  "W3": {"HSE": [[24, 60], null], "RCN": [[0, 96]], "1177": [[0, 72]], "HNZ": [[36, 60]]},
  "W4": {"RCN": [[0, 96]], "HPB": [null]},
  "W1": {"NHS": [[0, 60]], "HSE": [[24, 60], null], "AAP": [[0, 72]], "CPS": [null], "RCN": [[0, 96]], "1177": [[0, 72]], "HNZ": [null]},
  "W2": {"HSE": [null], "AAP": [[0, 72]], "CPS": [null], "RCN": [[0, 96]]},
  "W5": {"NHS": [[0, 60]], "HSE": [[24, 60], null], "CPS": [null], "RCN": [[0, 96]], "1177": [[0, 72]], "HNZ": [null]},
  "W8": {"HSE": [[24, 60], null], "CPS": [null], "RCN": [[0, 96]], "HNZ": [null]},
  "W9": {"CPS": [null], "HNZ": [null]},
  "W10": {"NHS": [[0, 60]], "HSE": [[24, 60], null], "RCN": [[0, 96]]},
  "W11": {"HSE": [null], "HNZ": [null]},
  "W12": {"CPS": [[36, 60]], "RCN": [[0, 96]], "HNZ": [null], "HPB": [null]},
  "W13": {"HSE": [null], "CPS": [null], "RCN": [[0, 96]]},
  "W14": {"HSE": [[24, 60], null], "RCN": [[0, 96]]},
  "W15": {"HSE": [[24, 60]], "CPS": [null]},
  "W16": {"HSE": [[24, 60], null], "CPS": [null], "RCN": [[0, 96]]},
  "W17": {"HSE": [null], "1177": [[0, 72]], "HNZ": [null]},
  "W18": {"HSE": [null], "RCN": [[0, 96]]},
  "W19": {"HSE": [null], "RCN": [[0, 96]]},
  "K1": {"HSE": [[24, 60], null], "RCN": [[0, 144]], "1177": [[0, 72]], "HNZ": [null]},
  "K2": {"HSE": [null], "RCN": [[0, 144]], "1177": [[0, 72]], "HNZ": [null]},
  "K16": {"HSE": [[24, 60], null], "1177": [[0, 72]], "HNZ": [null]},
  "K3": {"AAP": [[12, 60]], "RCN": [[0, 144]], "1177": [[0, 72]], "HNZ": [null]},
  "K4": {"HSE": [[24, 60]], "AAP": [[12, 60]], "RCN": [[0, 144]], "1177": [[0, 72]]},
  "K5": {"AAP": [[12, 60]], "RCN": [[0, 144]]},
  "K6": {"HSE": [null], "RCN": [[0, 144]], "1177": [[0, 72]], "HNZ": [null]},
  "K7": {"HSE": [[24, 60], null], "AAP": [[12, 60]], "HNZ": [null]},
  "K8": {"HSE": [[24, 60], null], "1177": [[0, 72]], "HNZ": [null]},
  "K9": {"HSE": [null], "AAP": [[12, 60]], "HNZ": [null]},
  "K11": {"HSE": [[24, 60], null], "AAP": [[12, 60]]},
  "K12": {"HSE": [[24, 60], null]},
  "K13": {"HSE": [null], "1177": [[0, 72]]},
  "K19": {"HSE": [[24, 60]], "AAP": [[12, 60]]},
  "K14": {"HSE": [null]},
  "K15": {"NHS": [[0, 60]], "HSE": [[24, 60]]},
  "K18": {"HSE": [[24, 60], null]},
  "K17": {"HSE": [[24, 60]], "HNZ": [null]},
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
// 12 Dec 2026; ledger: project files parenting/3-5y/round3/saved-2026-12-12.tsv and parenting/3-5y/owner-copies-3-5y.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
