# Exercise planner: requirements

What the planner shall do, written from what it did on 2 January 2027. Requirements shared by every tool are in
[`docs/REQUIREMENTS.md`](../../docs/REQUIREMENTS.md), which also explains the IDs and the ✓ (an automated test checks
it). Why each choice was made is in [`DECISIONS.md`](DECISIONS.md).

**Purpose.** Help someone choose a few exercises that together work the muscles they care about, or their heart and
lungs, with the equipment they have, and see what else each choice works.

**Not in scope.** Training programmes: no weights, repetitions, number of sets or schedule. Medical advice. Advice by
age.

## 1. What to train

- **EX-101** The visitor shall be able to choose any mix of 15 muscle groups, and heart and lungs.
- **EX-102** Shoulders shall be three groups (front, side, rear), so that one exercise can't make "shoulders" look
  covered. ✓
- **EX-103** Each muscle group shall show an everyday name and the anatomical one.
- **EX-104** One tap shall choose Whole body, Major muscle groups (WHO), Upper body, Lower body, Core, or Heart and
  lungs, or clear the choice. Whole body includes heart and lungs; the WHO group is every muscle group without it.
- **EX-105** Nothing shall be chosen when the page opens, neither targets nor equipment.

## 2. Equipment

- **EX-201** The visitor shall be able to tick each kind of equipment, grouped as space and steps, home kit, free
  weights, machines, and cardio machines and pool.
- **EX-202** One tap shall choose Full gym, Machines only, Free weights only, Home with dumbbells, or No equipment.
- **EX-203** Bodyweight exercises shall be a separate option, on by default. A preset may switch it on but never off.
- **EX-204** Only exercises possible with the chosen equipment shall be suggested. ✓
- **EX-205** An exercise shall be named for the equipment the visitor has ("Cable or machine lateral raise", not
  "Dumbbell lateral raise"). ✓
- **EX-206** Where a source classified only one version of an exercise, other versions shall be shown as assumed to
  work the same muscles. ✓

## 3. Fine-tuning

- **EX-301** These settings shall be available in a closed section, with these defaults:

  | Setting | Range | Default |
  |---|---|---|
  | Most exercises in a suggestion | 1 to 10 | 7 ✓ |
  | Number of suggestions | 1 to 6 | 2 ✓ |
  | How different suggestions are | All different, Some shared (up to half), Any | Some shared |
  | Sets at which a muscle counts as covered | ½, 1, 2, 3 | 1 |

- **EX-302** A covered level other than 1 set shall be marked "changed from the default".
- **EX-303** The visitor shall be able to leave out any exercise, and it shall then never be suggested. ✓
- **EX-304** The list of exercises shall say which ones need equipment that isn't ticked.
- **EX-305** One tap shall reset everything.
- **EX-306** Settings that are out of range or unreadable shall be replaced by valid ones, not cause an error. ✓

## 4. Counting sets

- **EX-401** One set of an exercise shall count as 1 set for a muscle it trains directly and ½ for one it trains
  indirectly (Pelland et al. 2026). ✓
- **EX-402** Where that study's Table 1A classifies an exercise for a muscle, the planner shall follow it exactly and
  never contradict it. ✓
- **EX-403** Every other classification shall be marked ◇ as the planner's own assumption, or † where studies measured
  the muscle growing with that exercise. † supports counting the muscle, not whether it is a full or half set. ✓
- **EX-404** A † shall need a study that meets the standard on the methods page ("Evidence from studies that measured
  muscle growth").
- **EX-405** Muscles that only hold still shall be shown as "steadied" and not counted, except in exercises that are a
  hold (plank, farmer's carry).
- **EX-406** Only continuous, rhythmic activity shall count for heart and lungs. Kettlebell swings and burpees shall
  show their effort value but not count. ✓
- **EX-407** Effort values (MET) shall be copied unchanged from the 2024 Adult Compendium with their codes, and use
  none that it marks as estimated. They shall be shown as light, moderate or vigorous by the WHO's limits. ✓ (limits
  only)

## 5. Finding suggestions

- **EX-501** Suggestions shall be ranked by how much of the targets they cover, then fewest exercises, then most work
  on the targets. ✓ (the first two)
- **EX-502** A covered level above 1 shall be reached with different exercises, never the same one twice. ✓
- **EX-503** Later suggestions shall respect the chosen difference, and among equally good lists take the one sharing
  the fewest exercises with earlier ones. ✓
- **EX-504** If not enough lists differ that much, the limit shall be loosened 10% at a time, and the page shall say
  how much is shared. ✓ (that loosening is reported)
- **EX-505** The page shall say when a target isn't covered, when nothing available trains it, when fewer suggestions
  were found than asked for, when an exercise is in every suggestion, and when the search was cut short.
- **EX-506** A whole-body search with a full gym shall take under 2 seconds (3 at the 2 and 3 set levels). ✓
- **EX-507** Suggestions shall update at once when any choice changes, with no button to press.

## 6. Showing suggestions

- **EX-601** The first suggestion shall be open and the others closed, under a table comparing them.
- **EX-602** Within a suggestion, exercises shall be listed in this order: most muscles worked first, holds, heart and
  lungs, then interval activities. ✓
- **EX-603** Each exercise shall show the muscles it works directly and indirectly, those it steadies, its movement,
  and a link on how to do it.
- **EX-604** A how-to page shall say how to set up, how to move and how far. ACE, NASM, NSCA and similar bodies come
  first; an app or magazine page is used only when nothing better exists, and marked "Weaker source". ✓ (the sources
  and the mark)
- **EX-605** When muscles are chosen, a chart shall show the sets each one gets: a radar chart, or bars for fewer than
  three. It shall mark the covered level, write out every value, and offer the same numbers as a table.
- **EX-606** A second, closed chart shall show all 15 muscle groups.
- **EX-607** Heart and lungs shall be stated in words, not drawn on the chart, because it isn't a muscle.
- **EX-608** A suggestion with bodyweight-only exercises shall say they may count for less than shown.
- **EX-609** A suggestion for heart and lungs shall give the WHO's weekly advice for ages 18 to 64, and link to its
  advice for older adults.
- **EX-610** The page shall tell people with a health condition or injury, or who haven't exercised for a while, to ask
  a GP or physiotherapist first.

## 7. Drawings

- **EX-701** Each exercise shall have a "Show how" animation from the side and the front, with written cues, drawn from
  its how-to page and shown only for the version it draws. ✓ (the match)
- **EX-702** Figures shall keep their proportions, stay above the floor and stay in view throughout the movement. ✓
- **EX-703** Only one animation shall play at a time: the one most in view, or the last one started by hand.
- **EX-704** Front and back muscle maps shall show direct (solid), indirect (hatched) and steadied (dashed) muscles
  exactly as they are counted, with the same information in words. ✓
- **EX-705** Animations and maps shall be marked "First-pass illustration": not reviewed by a professional, and not
  measured muscle activity.
- **EX-706** One tap shall open or close all the drawings.

## 8. Saving and sharing

- **EX-801** The page address shall hold every setting that differs from the default, and ignore values it doesn't
  know.
- **EX-802** Links from before 20 Nov 2026 that say "shoulders" shall still work and choose all three shoulder groups.
- **EX-803** Each suggestion shall be downloadable as one HTML file with the choices, exercises, animations, muscle
  maps, charts, and all sources and links.
- **EX-804** That file shall contain no scripts and load nothing. ✓ Its animations shall play only when the reader
  presses Play.

## Known gaps

- The page and the exported file say "Alpha", but the tool's label is Beta (a site-wide mismatch; see
  `docs/REQUIREMENTS.md`).
- `DECISIONS.md` (19 Nov 2026) says only the "No equipment" preset switches bodyweight exercises on. "Full gym" and
  "Home with dumbbells" do so too. EX-203 describes what the page does now.
