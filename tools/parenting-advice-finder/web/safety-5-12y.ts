// Keeping your child safe, 5–12 years (fifth to 13th birthday): what public health and professional bodies advise
// parents about roads and going out alone, bikes, scooters, e-scooters and helmets, water and swimming, staying home
// alone, car seats and boosters, trampolines and risky play, medicines and household chemicals, protective gear for
// sport, and what to do in an emergency.
// First pass, 13 Dec 2026, by Claude (Opus 5.5, high effort), under the owner's delegation of judgement calls (13 Dec
// 2026). Second pass (late pages), 13 Dec 2026. Independent check by a separate session (Opus 5.5, 13 Dec 2026;
// checks/safety-5-12y-independent-check.md), applied the same day (see "Independent check" below). On the 5–12 years page (web/age-5-12y.ts).
// Every tick was matched by program to the owner's copy; the exact words are in the project file parenting/5-12y/safety-5-12y-first-pass-quotes.md. This file is generated:
// change parenting/5-12y/scripts/build_safety.py and safety_ev.py (project files), not this file.
// Bodies: the American Academy of Pediatrics, the Canadian Paediatric Society, Raising Children Network, Ireland's HSE,
// Sweden's 1177, Brazil's Ministry of Health (handbook), KidsHealth NZ (its own sentences only), the NHS and Singapore's Health
// Promotion Board. Online safety is under Screens.
// Age rule for this band (brief, 13 Dec 2026): a page counts if its range covers all of 5–12, starts inside the band
// and runs to the 13th birthday or later, or lies wholly inside it; not if it starts before the fifth birthday and
// ends inside the band. "a to b years" = [12a, 12(b+1)) months. A page with no age counts as "no age given"; a section
// with its own age heading takes that heading's range; a line that states its own age counts for that age. Safeguard
// for wide bands (owner's decision, 6 Dec 2026): SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Calls (for ../DECISIONS.md; detail in the quotes file): 1177's "Säkerhet för barn" (mainly newborn to about 6 by its
// own words) counts only by its lines that state an age (booster to 10-12 years, helmet law under 15); Raising
// Children Network's water page (0-8 years) and Brazil's 4 to 6 years section don't count; the AAP's teen water page
// is read as 12 to 18, except its line on "kids of any age"; the AAP's home alone page (a magazine article quoting
// one paediatrician) and walking-to-school page (one named author) count as the AAP's; KidsHealth NZ's car seat page
// (newborn to 6-9 years) doesn't count; AEP lines that appear only in teasers for other pages are not used. Most points
// are safety-related, so one body is enough to show them: R4, ES1, WA9 and P2 rest on one body. No "Bodies differ" point:
// Brazil's view on boosters (C1), and Raising Children Network's on trampolines (T1), are in the notes.
// Independent check (13 Dec 2026), one line per finding:
// F1 applied: H1 to H8 are no longer safety-flagged; each states "(agreed for 9 to 12 years)", the section intro says
//    the advice is for children from about 9 and no body advises leaving a younger child alone; H1 adds the AAP's
//    back-to-school lines (supervision after school in early and middle childhood; 11- and 12-year-olds not to an empty
//    house unless unusually mature); H7 adds its check-in line; the roads intro no longer says every point states its age.
// F2 applied: owner's copies filed for 3-5 years that count by this band's age rule were copied into 5-12y/text and
//    added: the HSE's playgrounds and roads, scooters, car seats, water outside the home and poison pages (no age range;
//    the lead's call, taken as the check recommends), Raising Children Network's car seats (0-12 years) and trampolines
//    (6-15 years), and the AAP's trampoline and bike helmet pages. 20 labels change; new points T3 to T6 (trampoline
//    rules, agreed for 6 to 12 years, as the AAP's rules are for children it lets jump, over 6). Learning to swim held,
//    as the check recommends.
// F3 applied: KidsHealth NZ off WA4 (now Agreed by 2); its WA1 detail no longer says arm's reach. WA8 keeps KidsHealth
//    (the check's recommendation).
// F4 applied: H9 reworded. F5 applied: "programme". F6 applied: W16 says "bright or reflective clothing".
// F7 applied: the AAP's first-day quote is off R7 (the AAP stays through its way-to-school line).
// F8 partly applied: the roads intro now says ranges are shown beside each body; the quotes file's "Shared age" is
//    worked out by the engine and is left as it is. F9 applied: P2 now one claim, with rough water and busy roads in
//    the CPS's detail. F10 (pages worth saving): for the owner, listed in the quotes file.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "1177" | "BR"
  | "HPB" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-physical-activity-5-18"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-playgrounds-roads", "hse-scooters", "hse-car-seats", "hse-water-outside", "hse-poison-risks"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-safety-6-years", "aap-safety-8-years", "aap-safety-10-years", "aap-bike-safety-myths", "aap-way-to-school", "aap-back-to-school", "aap-home-alone", "aap-water-teens", "aap-bike-helmet", "aap-trampolines"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-bike-helmets", "cps-home-trampolines", "cps-water-safety", "cps-risky-play", "cps-e-scooters-bikes", "cps-physical-activity-children-youth"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-bikes-scooters", "rcn-going-out-independently", "rcn-home-alone", "rcn-school-children-at-play", "rcn-car-seats", "rcn-trampoline-safety"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-sakerhet", "se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"] },
  { code: "BR", name: "Ministry of Health (Ministério da Saúde)", country: "Brazil", refs: ["br-caderneta-crianca-7ed"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-home-safety-hazards", "hpb-fitness-fun-for-kids"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-water-safety"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["1177", "BR"];

export type Section = "roads" | "wheels" | "water" | "home" | "car" | "play" | "poisons" | "sport" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/5-12y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "R1", "section": "roads", "text": "Children aren't ready to deal with traffic on their own until about 10 or older.", "says": {"HSE": ["hse-playgrounds-roads"], "AAP": ["aap-safety-6-years", "aap-way-to-school", "aap-back-to-school"], "RCN": ["rcn-going-out-independently"], "1177": ["se-1177-utveckling-5-6-ar", "se-1177-utveckling-6-7-ar", "se-1177-utveckling-8-9-ar", "se-1177-utveckling-10-12-ar"]}, "safety": true, "range": {"HSE": "its line on children under 12", "AAP": "no age given", "RCN": "5-11 years"}, "detail": {"HSE": "Children under 12 should not cross the road alone.", "AAP": "Children usually aren't ready to walk to school without an adult until about age 10 (fifth grade); its back-to-school page says 9 to 11. At 6, children can't yet judge sound, distance or the speed of a car.", "RCN": "Children under 10 generally don't yet have the skills to deal with driveways, cars, roads and car parks on their own.", "1177": "At 5 to 9, children don't yet have the maturity and experience for traffic. Around 12, most can walk or cycle in traffic, for example between home, school and activities if traffic is fairly quiet."}},
  {"id": "R2", "section": "roads", "text": "Your child learns road safety by watching you, so show safe habits near roads.", "says": {"AAP": ["aap-way-to-school"], "RCN": ["rcn-going-out-independently"]}, "safety": true, "range": {"AAP": "no age given", "RCN": "5-11 years"}},
  {"id": "R3", "section": "roads", "text": "Give your child plenty of practice near real roads, for example by walking to and from school together.", "says": {"AAP": ["aap-way-to-school"], "RCN": ["rcn-going-out-independently"]}, "safety": true, "range": {"AAP": "no age given", "RCN": "5-11 years"}},
  {"id": "R4", "section": "roads", "text": "Teach your child to stop at the kerb and look both ways before crossing, and to keep watching for traffic.", "says": {"AAP": ["aap-safety-6-years", "aap-way-to-school", "aap-back-to-school"]}, "safety": true, "range": {"AAP": "no age given"}},
  {"id": "R5", "section": "roads", "text": "Before your child goes somewhere on their own, go the route together first, walking or cycling.", "says": {"AAP": ["aap-way-to-school", "aap-back-to-school"], "RCN": ["rcn-going-out-independently"]}, "safety": true, "range": {"AAP": "no age given", "RCN": "5-11 years"}, "detail": {"AAP": "Practise crossing the streets on the way to school, and the bike route, before school starts."}},
  {"id": "R7", "section": "roads", "text": "When your child starts going out without an adult, it helps if they go with a friend or an older brother or sister.", "says": {"AAP": ["aap-way-to-school"], "RCN": ["rcn-going-out-independently"]}, "safety": true, "range": {"AAP": "no age given", "RCN": "5-11 years"}},
  {"id": "R8", "section": "roads", "text": "Teach your child never to go with, or get into a car with, someone they don't know.", "says": {"AAP": ["aap-way-to-school"], "RCN": ["rcn-going-out-independently"]}, "safety": true, "range": {"AAP": "no age given", "RCN": "5-11 years"}, "detail": {"AAP": "Make sure they know how to say no, and to yell and run for help if needed."}},
  {"id": "W1", "section": "wheels", "text": "Your child should wear a helmet every time they ride a bike.", "says": {"HSE": ["hse-playgrounds-roads"], "AAP": ["aap-safety-6-years", "aap-safety-8-years", "aap-safety-10-years", "aap-bike-safety-myths", "aap-way-to-school", "aap-back-to-school"], "CPS": ["cps-bike-helmets"], "RCN": ["rcn-bikes-scooters"], "1177": ["se-1177-sakerhet"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given"}, "detail": {"AAP": "However short the ride: most bike crashes happen near home.", "1177": "In Sweden the law says children under 15 must wear a helmet on a two-wheeled bike."}},
  {"id": "W1b", "section": "wheels", "text": "Your child should also wear a helmet on a scooter, skateboard or in-line skates.", "says": {"HSE": ["hse-scooters"], "AAP": ["aap-bike-helmet"], "CPS": ["cps-bike-helmets"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given"}},
  {"id": "ES1", "section": "wheels", "text": "Children under 16 shouldn't ride e-scooters or e-bikes, or ride on them as passengers.", "says": {"CPS": ["cps-e-scooters-bikes"]}, "safety": true, "detail": {"CPS": "Most children under 16 don't have the strength, coordination or experience to control them: they speed up quickly and can reach 30 to 50 km/h. Scooters and bikes without a motor are safer choices."}, "note": "Raising Children Network says that in Australia children under 16 may legally ride low-powered motorised scooters, but laws on more powerful e-scooters vary: check with your state or territory road authority."},
  {"id": "W2", "section": "wheels", "text": "The helmet must fit properly.", "says": {"HSE": ["hse-playgrounds-roads"], "AAP": ["aap-safety-6-years", "aap-way-to-school"], "CPS": ["cps-bike-helmets"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given"}, "detail": {"CPS": "The straps go in front of and behind the ears and fasten snugly under the chin.", "RCN": "The chinstrap is firmly fastened and not twisted."}},
  {"id": "W3", "section": "wheels", "text": "Choose a helmet that meets a safety standard: look for the label.", "says": {"AAP": ["aap-safety-6-years", "aap-way-to-school"], "CPS": ["cps-bike-helmets"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"AAP": "no age given", "CPS": "no age given"}},
  {"id": "W8", "section": "wheels", "text": "Use a helmet made for the activity.", "says": {"AAP": ["aap-bike-safety-myths"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"AAP": "no age given"}, "detail": {"AAP": "Only a bike helmet is made to protect the head in a bike fall. Don't let your child wear another type, such as a football helmet, unless it is a multisport helmet certified for cycling.", "RCN": "For skateboarding, use a skateboarding helmet, which protects the back of the head, not a bike helmet."}},
  {"id": "W4", "section": "wheels", "text": "Take your child with you to try helmets on when you buy one.", "says": {"CPS": ["cps-bike-helmets"], "RCN": ["rcn-bikes-scooters"]}, "range": {"CPS": "no age given"}},
  {"id": "W5", "section": "wheels", "text": "Don't use a second-hand helmet: it may have been damaged in a crash.", "says": {"CPS": ["cps-bike-helmets"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"CPS": "no age given"}, "detail": {"CPS": "Unless you know its history."}},
  {"id": "W6", "section": "wheels", "text": "Replace a helmet after a crash or a hard fall.", "says": {"CPS": ["cps-bike-helmets"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"CPS": "no age given"}, "detail": {"CPS": "Also replace it when it is more than 5 years old, as the plastic becomes brittle."}},
  {"id": "W7", "section": "wheels", "text": "Wear a helmet yourself when you ride: it encourages your child to wear one.", "says": {"AAP": ["aap-bike-helmet"], "CPS": ["cps-bike-helmets"], "RCN": ["rcn-bikes-scooters"]}, "range": {"AAP": "no age given", "CPS": "no age given"}, "detail": {"AAP": "Riding with an adult who wears a helmet is the most important thing that makes children wear one."}},
  {"id": "W17", "section": "wheels", "text": "On skates, a scooter or a skateboard, your child should also wear pads, such as knee and elbow pads.", "says": {"HSE": ["hse-scooters"], "RCN": ["rcn-bikes-scooters"], "HPB": ["hpb-fitness-fun-for-kids"]}, "safety": true, "range": {"HSE": "no age given", "HPB": "no age given"}, "detail": {"HSE": "Knee, wrist and elbow pads that fit, on a scooter.", "RCN": "Wrist guards as well as elbow and knee pads, on a scooter, in-line skates or a skateboard.", "HPB": "A helmet and knee and elbow guards for cycling or roller-blading."}},
  {"id": "W9", "section": "wheels", "text": "Make sure the bike is the right size for your child: a bike that is too big is dangerous.", "says": {"HSE": ["hse-playgrounds-roads"], "AAP": ["aap-bike-safety-myths"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}, "detail": {"AAP": "Your child should be able to sit on the seat, hands on the handlebars, with the balls of both feet on the ground.", "RCN": "Your child should be able to straddle the bike and touch the ground with both feet. Many injuries happen on bikes that are too big."}},
  {"id": "W10", "section": "wheels", "text": "Check your child's bike regularly, including the brakes and tyres.", "says": {"HSE": ["hse-playgrounds-roads"], "AAP": ["aap-way-to-school"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}, "detail": {"HSE": "Check the brakes, lights, reflectors, tyres and bell are working.", "AAP": "Show your child how to check the tyres, brakes, seat and handlebar height, at least once a year."}},
  {"id": "W11", "section": "wheels", "text": "Younger children should learn and ride in safe places away from traffic, not on the road.", "says": {"HSE": ["hse-scooters"], "AAP": ["aap-safety-6-years", "aap-way-to-school"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}, "detail": {"HSE": "A child should never use a scooter on the road.", "AAP": "At 6, your child is too young to ride in the street.", "RCN": "For example a backyard or park, before a bike path or footpath."}},
  {"id": "W12", "section": "wheels", "text": "Stay with your child and watch them ride until you are sure they can ride safely.", "says": {"HSE": ["hse-scooters"], "AAP": ["aap-safety-8-years", "aap-safety-10-years", "aap-way-to-school"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}, "detail": {"HSE": "On a scooter, a child should always be supervised by an adult."}},
  {"id": "W13", "section": "wheels", "text": "Teach your child the road rules for cyclists, including hand signals, before they ride on the road.", "says": {"AAP": ["aap-safety-8-years", "aap-safety-10-years", "aap-bike-safety-myths", "aap-way-to-school", "aap-back-to-school"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"AAP": "no age given"}, "detail": {"AAP": "In the US: ride on the right, with traffic, use hand signals, and obey traffic lights and stop signs.", "RCN": "In Australia: keep to the left, obey road signs, give way to pedestrians, and signal for turning and passing."}},
  {"id": "W14", "section": "wheels", "text": "The skills for cycling safely in traffic are still developing until about 12.", "says": {"HSE": ["hse-playgrounds-roads"], "RCN": ["rcn-bikes-scooters"], "1177": ["se-1177-utveckling-10-12-ar"]}, "safety": true, "range": {"HSE": "its line on children under 12", "1177": "10-12 år"}, "detail": {"HSE": "Children under 12 shouldn't cycle on their own in or near traffic.", "RCN": "Until about 12 to 13. A school-based bike education programme can help.", "1177": "Around 12, most children can walk or cycle in traffic."}, "note": "The AAP says to use your judgement about letting older children ride in traffic: think about how busy the roads are, how mature your child is and how well they can focus on traffic and follow the rules."},
  {"id": "W15", "section": "wheels", "text": "Your child shouldn't ride at dusk or after dark.", "says": {"AAP": ["aap-safety-8-years", "aap-safety-10-years", "aap-bike-safety-myths", "aap-way-to-school"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"AAP": "no age given"}},
  {"id": "W16", "section": "wheels", "text": "Dress your child in bright or reflective clothing when they ride, so others can see them.", "says": {"HSE": ["hse-playgrounds-roads"], "AAP": ["aap-way-to-school", "aap-back-to-school"], "RCN": ["rcn-bikes-scooters"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}, "detail": {"HSE": "Reflective or high-visibility clothing."}, "note": "The AAP also suggests bright backpacks and jackets, ideally with reflective material, for children walking to school."},
  {"id": "WA1", "section": "water", "text": "An adult should supervise whenever your child is in or near water.", "says": {"HSE": ["hse-water-outside"], "AAP": ["aap-safety-8-years", "aap-water-teens"], "CPS": ["cps-water-safety"], "KH": ["kidshealth-water-safety"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "age 8; teens (12-18)", "CPS": "no age given"}, "detail": {"HSE": "Don't let your child out of your sight when they are in or near water.", "AAP": "At 8, your child is not safe alone in water, even if they can swim. Even among older children and teens, most drownings happen when no adult is supervising.", "CPS": "Other children being there doesn't prevent drowning: they may not notice the signs or react quickly enough.", "KH": "Never leave children unsupervised around water: it takes only seconds to drown."}},
  {"id": "WA2", "section": "water", "text": "Being able to swim, or having swimming lessons, doesn't on its own protect a child from drowning.", "says": {"AAP": ["aap-safety-8-years", "aap-water-teens"], "CPS": ["cps-water-safety"]}, "safety": true, "range": {"AAP": "no age given", "CPS": "no age given"}, "detail": {"CPS": "Children don't really become competent swimmers until age 6 or 7."}},
  {"id": "WA4", "section": "water", "text": "Take extra care with streams, canals and other fast-moving water.", "says": {"AAP": ["aap-safety-8-years"], "CPS": ["cps-water-safety"]}, "safety": true, "range": {"AAP": "age 8", "CPS": "no age given"}, "detail": {"AAP": "Never let your child swim in canals or any fast-moving water.", "CPS": "Keep children away from ponds and streams unless you are with them, at any time of year."}},
  {"id": "WA6", "section": "water", "text": "Water wings, rings and other inflatable swim toys are not safety devices.", "says": {"AAP": ["aap-water-teens"], "CPS": ["cps-water-safety"]}, "safety": true, "range": {"AAP": "teens (12-18)", "CPS": "no age given"}, "note": "Ireland's HSE says to make sure arm bands and other floating aids carry an approved safety standard mark and fit properly; it doesn't call them safety devices."},
  {"id": "WA7", "section": "water", "text": "Choose an approved life jacket for your child.", "says": {"HSE": ["hse-water-outside"], "AAP": ["aap-water-teens"], "CPS": ["cps-water-safety"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "teens (12-18)", "CPS": "no age given"}, "detail": {"HSE": "For boating and water sports.", "AAP": "For teens: always wear one in or on boats and other watercraft.", "CPS": "Check the label for the national standard, and choose the right size for your child's weight."}},
  {"id": "WA8", "section": "water", "text": "If you have a home pool, fence it on all sides, with a gate that closes and latches by itself.", "says": {"CPS": ["cps-water-safety"], "KH": ["kidshealth-water-safety"]}, "safety": true, "range": {"CPS": "no age given"}, "detail": {"CPS": "The house doesn't count as a side. The fence should be hard to climb and at least 1.2 m high.", "KH": "At least 1.2 m high, including around a spa pool. Check the gate shuts and latches every time, and never prop it open."}},
  {"id": "WA9", "section": "water", "text": "Teach your child what to do if caught in a rip: relax and float, raise a hand for help, and ride the rip until it stops.", "says": {"KH": ["kidshealth-water-safety"]}, "safety": true, "detail": {"KH": "Surf Lifesaving New Zealand's 3 Rs: relax, raise, ride."}},
  {"id": "H1", "section": "home", "text": "There's no set age for staying home alone: it depends on your child's maturity as well as their age (agreed for 9 to 12 years).", "says": {"AAP": ["aap-home-alone", "aap-back-to-school"], "RCN": ["rcn-home-alone"]}, "range": {"AAP": "no age given", "RCN": "9-18 years"}, "detail": {"AAP": "Most US states have no law on it. In a 2015 article an AAP paediatrician says most children in fourth or fifth grade are ready to be left alone for short periods. The AAP's back-to-school advice (2026) says children need an adult's supervision after school during early and middle childhood, and that 11- and 12-year-olds shouldn't come home to an empty house unless they are unusually mature.", "RCN": "You're the best judge of when your child is ready. Australia has no law setting an age."}},
  {"id": "H2", "section": "home", "text": "Make sure your child isn't frightened of being home alone (agreed for 9 to 12 years).", "says": {"AAP": ["aap-home-alone"], "RCN": ["rcn-home-alone"]}, "range": {"AAP": "no age given", "RCN": "9-18 years"}, "detail": {"RCN": "If your child feels unsure, be patient: there's no need to rush."}},
  {"id": "H3", "section": "home", "text": "Start with short times alone and build up gradually (agreed for 9 to 12 years).", "says": {"AAP": ["aap-home-alone"], "RCN": ["rcn-home-alone"]}, "range": {"AAP": "no age given", "RCN": "9-18 years"}, "detail": {"AAP": "For example, a trip to the shop.", "RCN": "For example, 10 minutes."}},
  {"id": "H4", "section": "home", "text": "Before you leave your child alone, talk through what to do, including in an emergency (agreed for 9 to 12 years).", "says": {"AAP": ["aap-home-alone"], "RCN": ["rcn-home-alone"]}, "range": {"AAP": "no age given", "RCN": "9-18 years"}, "detail": {"AAP": "Do a practice run first."}},
  {"id": "H5", "section": "home", "text": "Write down the phone numbers your child might need while you're out (agreed for 9 to 12 years).", "says": {"AAP": ["aap-home-alone"], "RCN": ["rcn-home-alone"]}, "range": {"AAP": "no age given", "RCN": "9-18 years"}, "detail": {"AAP": "Your work and mobile numbers, and those of neighbours and family nearby."}},
  {"id": "H6", "section": "home", "text": "It helps to have a trusted adult nearby who can come if needed (agreed for 9 to 12 years).", "says": {"AAP": ["aap-home-alone"], "RCN": ["rcn-home-alone"]}, "range": {"AAP": "no age given", "RCN": "9-18 years"}, "detail": {"RCN": "If you'll be away for the whole day, a trusted adult could pop in."}},
  {"id": "H7", "section": "home", "text": "Ask your child to phone you when they get home (agreed for 9 to 12 years).", "says": {"AAP": ["aap-home-alone", "aap-back-to-school"], "RCN": ["rcn-home-alone"]}, "range": {"AAP": "no age given", "RCN": "9-18 years"}, "detail": {"AAP": "Agree a set time to be home, and a check-in by phone with you or a neighbour."}},
  {"id": "H8", "section": "home", "text": "Agree rules on what your child can and can't do while alone, such as having friends over (agreed for 9 to 12 years).", "says": {"AAP": ["aap-home-alone"], "RCN": ["rcn-home-alone"]}, "range": {"AAP": "no age given", "RCN": "9-18 years"}},
  {"id": "H9", "section": "home", "text": "Being home alone isn't the only option: look at after-school care or other child care (agreed for 9 to 12 years).", "says": {"AAP": ["aap-home-alone"], "RCN": ["rcn-home-alone"]}, "range": {"AAP": "no age given", "RCN": "9-18 years"}, "detail": {"RCN": "If you're not sure your child is ready, wait, and look into babysitters or outside school hours care in the meantime."}},
  {"id": "C1", "section": "car", "text": "Your child should use a booster seat until the adult seat belt fits properly.", "says": {"HSE": ["hse-car-seats"], "AAP": ["aap-safety-6-years", "aap-safety-8-years", "aap-safety-10-years", "aap-back-to-school"], "RCN": ["rcn-car-seats"], "1177": ["se-1177-sakerhet"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given"}, "detail": {"HSE": "A booster seat raises your child so the seat belt sits correctly. In Ireland that usually means a car seat or booster until around 12, depending on height and weight.", "AAP": "Usually at about 4 feet 9 inches (about 145 cm) tall and between 8 and 12 years old: the lap belt lies low and flat on the hips and the shoulder belt across the shoulder, not the face or neck.", "RCN": "Your child can use an adult lap-sash seatbelt only when they pass the 5-step test. Most 7-year-olds are too small for one, even though Australian law allows it.", "1177": "A booster seat or cushion from 4 to 5 until 10 to 12 years; children shorter than 135 to 140 cm should sit in an approved child seat. Only at about 10 to 12 can a child ride safely like an adult without one."}, "note": "Brazil's handbook (6 to 9 years) says that after 7½ years children should sit in the back seat with a three-point seat belt; it doesn't mention a booster seat at that age."},
  {"id": "C2", "section": "car", "text": "Children should ride in the back seat.", "says": {"HSE": ["hse-car-seats"], "AAP": ["aap-safety-6-years", "aap-safety-8-years", "aap-safety-10-years", "aap-back-to-school"], "BR": ["br-caderneta-crianca-7ed"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given", "BR": "6 to 9 years"}, "detail": {"AAP": "Children under 13.", "BR": "Only children over 10 may sit in the front, always with a seat belt."}, "note": "The HSE adds that in Ireland there is no law against children sitting in the front seat, as long as they use the right car seat or booster for their height and weight."},
  {"id": "C3", "section": "car", "text": "Make sure your child is buckled up on every trip.", "says": {"HSE": ["hse-car-seats"], "AAP": ["aap-safety-6-years", "aap-safety-8-years", "aap-safety-10-years", "aap-back-to-school"], "BR": ["br-caderneta-crianca-7ed"]}, "safety": true, "range": {"HSE": "no age given", "AAP": "no age given", "BR": "6 to 9 years"}, "detail": {"AAP": "Check that your child is properly restrained before you start the car, and buckle up yourself."}},
  {"id": "T1", "section": "play", "text": "Trampolines at home aren't a safe way for children to play: don't buy one for home.", "says": {"AAP": ["aap-trampolines"], "CPS": ["cps-home-trampolines"]}, "safety": true, "range": {"AAP": "no age given", "CPS": "no age given"}, "detail": {"AAP": "Keep children away from trampolines, except where there are professional coaches and specialised equipment. Children under 6 should never jump.", "CPS": "Injuries happen even when adults are watching, and nets don't prevent all injuries."}, "note": "Raising Children Network (6 to 15 years) says trampolines are fun for children over 6, with the safety rules below, and to wait until your child is older than 6 before getting one."},
  {"id": "T2", "section": "play", "text": "Trampoline parks are not safer than home trampolines.", "says": {"AAP": ["aap-trampolines"], "CPS": ["cps-home-trampolines"]}, "safety": true, "range": {"AAP": "no age given", "CPS": "no age given"}, "detail": {"AAP": "Their bigger, bouncier surfaces and more jumpers raise the odds of severe injury. Wait until your child is at least 6."}},
  {"id": "T3", "section": "play", "text": "If your child uses a trampoline, only one child should jump at a time (agreed for 6 to 12 years).", "says": {"AAP": ["aap-trampolines"], "RCN": ["rcn-trampoline-safety"]}, "safety": true, "range": {"AAP": "6 and over (its rules for older children)", "RCN": "6-15 years"}},
  {"id": "T4", "section": "play", "text": "An adult should always watch while your child is on a trampoline (agreed for 6 to 12 years).", "says": {"AAP": ["aap-trampolines"], "RCN": ["rcn-trampoline-safety"]}, "safety": true, "range": {"AAP": "6 and over (its rules for older children)", "RCN": "6-15 years"}},
  {"id": "T5", "section": "play", "text": "No flips or somersaults on a trampoline: they can cause neck and spine injuries (agreed for 6 to 12 years).", "says": {"AAP": ["aap-trampolines"], "RCN": ["rcn-trampoline-safety"]}, "safety": true, "range": {"AAP": "6 and over (its rules for older children)", "RCN": "6-15 years"}, "detail": {"AAP": "They cause the most serious neck, head and back injuries."}},
  {"id": "T6", "section": "play", "text": "Make sure pads cover the trampoline's springs and frame (agreed for 6 to 12 years).", "says": {"AAP": ["aap-trampolines"], "RCN": ["rcn-trampoline-safety"]}, "safety": true, "range": {"AAP": "6 and over (its rules for older children)", "RCN": "6-15 years"}, "detail": {"AAP": "Check the pads every time your child jumps, and replace worn pads and nets first.", "RCN": "Even better, choose a trampoline with a safety net around the sides."}},
  {"id": "P1", "section": "play", "text": "Some risk in play, such as climbing or going fast on a bike, helps children learn their own limits (agreed for 5 to 8 years).", "says": {"CPS": ["cps-risky-play"], "RCN": ["rcn-school-children-at-play"]}, "range": {"CPS": "no age given", "RCN": "5-8 years"}, "note": "The CPS adds that risky play doesn't mean skipping safety measures such as helmets and life jackets."},
  {"id": "P2", "section": "play", "text": "Before free outdoor play, remove hazards your child can't recognise or manage.", "says": {"CPS": ["cps-risky-play"]}, "safety": true, "range": {"CPS": "no age given"}, "detail": {"CPS": "For example a rotten branch or damaged play equipment. Play in rough water or along busy roads should be avoided."}},
  {"id": "PO1", "section": "poisons", "text": "Keep medicines out of your child's reach, for example on a high shelf or in a locked box.", "says": {"HSE": ["hse-poison-risks"], "HPB": ["hpb-home-safety-hazards"]}, "safety": true, "range": {"HSE": "no age given", "HPB": "no age given"}, "detail": {"HSE": "Keep them in their original containers, locked in a high cabinet or cupboard.", "HPB": "Keep them in child-resistant bottles or their original, clearly labelled containers."}},
  {"id": "PO2", "section": "poisons", "text": "Keep cleaning products and other household chemicals out of your child's reach.", "says": {"HSE": ["hse-poison-risks"], "HPB": ["hpb-home-safety-hazards"]}, "safety": true, "range": {"HSE": "no age given", "HPB": "no age given"}, "detail": {"HPB": "Keep cleaning products in their original containers, so they aren't mistaken for food or drink."}},
  {"id": "PO3", "section": "poisons", "text": "Don't tell your child that medicine is sweets to get them to take it.", "says": {"HSE": ["hse-poison-risks"], "HPB": ["hpb-home-safety-hazards"]}, "safety": true, "range": {"HSE": "no age given", "HPB": "no age given"}, "detail": {"HPB": "They may later eat medicine they find, thinking it is sweets."}},
  {"id": "PO4", "section": "poisons", "text": "When you give your child medicine, follow the label and check the dose: it depends on your child's age and weight.", "says": {"HSE": ["hse-poison-risks"], "HPB": ["hpb-home-safety-hazards"]}, "safety": true, "range": {"HSE": "no age given", "HPB": "no age given"}},
  {"id": "S1", "section": "sport", "text": "Your child should wear the protective gear made for their sport or activity, such as a helmet or pads.", "says": {"NHS": ["nhs-physical-activity-5-18"], "AAP": ["aap-safety-8-years", "aap-safety-10-years"], "CPS": ["cps-physical-activity-children-youth"], "HPB": ["hpb-fitness-fun-for-kids"]}, "safety": true, "range": {"AAP": "age 8; age 10", "CPS": "no age given", "HPB": "no age given"}, "detail": {"NHS": "For example for cycling and skateboarding.", "AAP": "For example shin pads, mouth guards, wrist guards, eye protection or helmets. Your child's coach can help you choose.", "CPS": "For cycling, skating, skateboarding, soccer and other activities.", "HPB": "For example a helmet and knee and elbow guards for cycling or roller-blading."}},
  {"id": "E1", "section": "help", "text": "Learn first aid and CPR.", "says": {"AAP": ["aap-safety-10-years", "aap-water-teens"], "CPS": ["cps-water-safety"]}, "safety": true, "range": {"AAP": "age 10; teens (12-18)", "CPS": "no age given"}, "detail": {"CPS": "Parents and pool owners should also learn to swim and how to rescue someone who is drowning."}},
  {"id": "E2", "section": "help", "text": "Teach your child when to call the emergency number.", "says": {"AAP": ["aap-home-alone"], "RCN": ["rcn-home-alone"]}, "safety": true, "range": {"AAP": "no age given", "RCN": "9-18 years"}, "detail": {"AAP": "In the US, 911.", "RCN": "In Australia, 000. Agree when to call 000 and when to call a neighbour."}},
  {"id": "E3", "section": "help", "text": "Make sure your child knows important details, such as their address and the phone numbers to call for help.", "says": {"AAP": ["aap-home-alone"], "RCN": ["rcn-going-out-independently", "rcn-home-alone"]}, "safety": true, "range": {"AAP": "no age given"}},
  {"id": "E4", "section": "help", "text": "If you think your child has swallowed medicine or a household chemical, get medical help straight away.", "says": {"HSE": ["hse-poison-risks"], "HPB": ["hpb-home-safety-hazards"]}, "safety": true, "range": {"HSE": "no age given", "HPB": "no age given"}, "detail": {"HSE": "In Ireland, contact the National Poisons Information Centre straight away: it can tell you when to get urgent medical care.", "HPB": "Don't feed your child anything. Note the time and what they swallowed, to tell the doctor."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "roads", theme: "safety", title: "Roads and going out alone", intro: "Many bodies' safety pages give no age range. Where a body's page is for part of 5 to 12 years, its age range is shown beside its name. Online safety is under Screens." },
  { id: "wheels", theme: "safety", title: "Bikes, scooters and helmets" },
  { id: "water", theme: "safety", title: "Water and swimming" },
  { id: "home", theme: "safety", title: "Staying home alone", intro: "Bodies' advice on staying home alone is for children from about 9. None of them advises leaving a younger child at home alone, and the AAP says children need an adult's supervision after school during early and middle childhood." },
  { id: "car", theme: "safety", title: "In the car" },
  { id: "play", theme: "safety", title: "Trampolines and risky play" },
  { id: "poisons", theme: "safety", title: "Medicines and household chemicals" },
  { id: "sport", theme: "safety", title: "Sport and active play" },
  { id: "help", theme: "help", title: "In an emergency" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 5–12 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "safety", title: "Keeping your child safe", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [60, 156];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "R1": {"HSE": [[0, 144]], "AAP": [[72, 84], null], "RCN": [[60, 144]], "1177": [[60, 84], [72, 96], [96, 120], [120, 156]]},
  "R2": {"AAP": [null], "RCN": [[60, 144]]},
  "R3": {"AAP": [null], "RCN": [[60, 144]]},
  "R4": {"AAP": [[72, 84], null]},
  "R5": {"AAP": [null], "RCN": [[60, 144]]},
  "R7": {"AAP": [null], "RCN": [[60, 144]]},
  "R8": {"AAP": [null], "RCN": [[60, 144]]},
  "W1": {"HSE": [null], "AAP": [[72, 84], [96, 108], [120, 132], null], "CPS": [null], "RCN": [[36, 168]], "1177": [[0, 180]]},
  "W1b": {"HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[36, 168]]},
  "ES1": {"CPS": [[0, 192]]},
  "W2": {"HSE": [null], "AAP": [[72, 84], null], "CPS": [null], "RCN": [[36, 168]]},
  "W3": {"AAP": [[72, 84], null], "CPS": [null], "RCN": [[36, 168]]},
  "W8": {"AAP": [null], "RCN": [[36, 168]]},
  "W4": {"CPS": [null], "RCN": [[36, 168]]},
  "W5": {"CPS": [null], "RCN": [[36, 168]]},
  "W6": {"CPS": [null], "RCN": [[36, 168]]},
  "W7": {"AAP": [null], "CPS": [null], "RCN": [[36, 168]]},
  "W17": {"HSE": [null], "RCN": [[36, 168]], "HPB": [null]},
  "W9": {"HSE": [null], "AAP": [null], "RCN": [[36, 168]]},
  "W10": {"HSE": [null], "AAP": [null], "RCN": [[36, 168]]},
  "W11": {"HSE": [null], "AAP": [[72, 84], null], "RCN": [[36, 168]]},
  "W12": {"HSE": [null], "AAP": [[96, 108], [120, 132], null], "RCN": [[36, 168]]},
  "W13": {"AAP": [[96, 108], [120, 132], null], "RCN": [[36, 168]]},
  "W14": {"HSE": [[0, 144]], "RCN": [[36, 168]], "1177": [[120, 156]]},
  "W15": {"AAP": [[96, 108], [120, 132], null], "RCN": [[36, 168]]},
  "W16": {"HSE": [null], "AAP": [null], "RCN": [[36, 168]]},
  "WA1": {"HSE": [null], "AAP": [[96, 108], [144, 216]], "CPS": [null], "KH": [[0, 216]]},
  "WA2": {"AAP": [[96, 108], null], "CPS": [null]},
  "WA4": {"AAP": [[96, 108]], "CPS": [null]},
  "WA6": {"AAP": [[144, 216]], "CPS": [null]},
  "WA7": {"HSE": [null], "AAP": [[144, 216]], "CPS": [null]},
  "WA8": {"CPS": [null], "KH": [[0, 216]]},
  "WA9": {"KH": [[0, 216]]},
  "H1": {"AAP": [[132, 156], null], "RCN": [[108, 216]]},
  "H2": {"AAP": [null], "RCN": [[108, 216]]},
  "H3": {"AAP": [null], "RCN": [[108, 216]]},
  "H4": {"AAP": [null], "RCN": [[108, 216]]},
  "H5": {"AAP": [null], "RCN": [[108, 216]]},
  "H6": {"AAP": [null], "RCN": [[108, 216]]},
  "H7": {"AAP": [null], "RCN": [[108, 216]]},
  "H8": {"AAP": [null], "RCN": [[108, 216]]},
  "H9": {"AAP": [null], "RCN": [[108, 216]]},
  "C1": {"HSE": [null], "AAP": [[72, 84], [96, 108], [120, 132], null], "RCN": [[0, 156]], "1177": [[48, 156], [120, 156]]},
  "C2": {"HSE": [null], "AAP": [[72, 84], [96, 108], [120, 132], null], "BR": [[72, 120]]},
  "C3": {"HSE": [null], "AAP": [[72, 84], [96, 108], [120, 132], null], "BR": [[72, 120]]},
  "T1": {"AAP": [null], "CPS": [null]},
  "T2": {"AAP": [null], "CPS": [null]},
  "T3": {"AAP": [[72, 216]], "RCN": [[72, 192]]},
  "T4": {"AAP": [[72, 216]], "RCN": [[72, 192]]},
  "T5": {"AAP": [[72, 216]], "RCN": [[72, 192]]},
  "T6": {"AAP": [[72, 216]], "RCN": [[72, 192]]},
  "P1": {"CPS": [null], "RCN": [[60, 108]]},
  "P2": {"CPS": [null]},
  "PO1": {"HSE": [null], "HPB": [null]},
  "PO2": {"HSE": [null], "HPB": [null]},
  "PO3": {"HSE": [null], "HPB": [null]},
  "PO4": {"HSE": [null], "HPB": [null]},
  "S1": {"NHS": [[60, 216]], "AAP": [[96, 108], [120, 132]], "CPS": [null], "HPB": [null]},
  "E1": {"AAP": [[120, 132], [144, 216]], "CPS": [null]},
  "E2": {"AAP": [null], "RCN": [[108, 216]]},
  "E3": {"AAP": [null], "RCN": [[60, 144], [108, 216]]},
  "E4": {"HSE": [null], "HPB": [null]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [

];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {

};
// Points whose agreement holds for only part of 3 to 5 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"H1": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "H2": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "H3": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "H4": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "H5": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "H6": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "H7": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "H8": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "H9": {"from": 108, "to": 156, "words": "(agreed for 9 to 12 years)"}, "T3": {"from": 72, "to": 156, "words": "(agreed for 6 to 12 years)"}, "T4": {"from": 72, "to": 156, "words": "(agreed for 6 to 12 years)"}, "T5": {"from": 72, "to": 156, "words": "(agreed for 6 to 12 years)"}, "T6": {"from": 72, "to": 156, "words": "(agreed for 6 to 12 years)"}, "P1": {"from": 60, "to": 108, "words": "(agreed for 5 to 8 years)"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aap-safety-6-years", body: "AAP", flag: "last Updated 4/8/2013: older than 10 years" },
  { ref: "aap-safety-8-years", body: "AAP", flag: "last Updated 4/8/2013: older than 10 years" },
  { ref: "aap-safety-10-years", body: "AAP", flag: "last Updated 4/8/2013: older than 10 years" },
  { ref: "aap-home-alone", body: "AAP", flag: "last Updated 5/14/2015: older than 10 years" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 13 Dec 2026; ledger: project files parenting/5-12y/saved-2026-12-13.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
