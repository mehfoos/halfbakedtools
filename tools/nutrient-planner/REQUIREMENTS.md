# Nutrient planner: requirements

What the tool shall do, written from what it did on 2 January 2027. Requirements shared with other tools are in
[`docs/REQUIREMENTS.md`](../../docs/REQUIREMENTS.md), which also explains the IDs and the ✓ (an automated test checks
it). Reasons are in [`DECISIONS.md`](DECISIONS.md).

**Purpose.** Show how one food, or a whole day's food, measures up against official UK, US or EU recommendations, and
suggest a few everyday foods that together come close to them.

**Not in scope.** A diet for a medical condition, meal times, shopping or prices, an allowance for nutrients lost in
cooking, and recipes written for the site.

How recipes are added is in `RECIPES-DESIGN.md`.

## 1. About the visitor

- **NUT-101** The visitor shall be able to set sex, age and weight, and whether they are pregnant or breastfeeding.
  Pregnancy shall be ignored for males. ✓
- **NUT-102** They shall be able to choose UK, US or EU recommendations. ✓
- **NUT-103** Targets shall follow the official table for that exact age and sex, including targets per kilogram and as
  a share of energy. ✓
- **NUT-104** The calorie range shall start at the official estimate for a low level of activity, 10% either way, until
  the visitor sets their own. ✓
- **NUT-105** Any target shall be replaceable with the visitor's own. It shall be marked custom, with the official
  value still available. ✓
- **NUT-106** Where one standard lacks something, such as a complete set of upper limits, the page shall say what is
  used instead.

## 2. Foods

- **NUT-201** Foods shall come from ten national food tables, offered equally, and a Blended table of foods found to be
  the same in at least two of them. Any mix of tables shall work. ✓
- **NUT-202** A table's values shall be used as published. A code such as "trace" shall be a label, never a number. ✓
- **NUT-203** A Blended value shall be the middle value of the tables that define the nutrient the same way, shown with
  its range.
- **NUT-204** The list shall start with common foods, with "All foods" and "Nothing" as choices, and single foods or
  whole categories switched on or off. ✓
- **NUT-205** Diet shall filter the list (vegetarian, vegan). A food of unknown diet shall be shown only when no diet
  is chosen. ✓
- **NUT-206** Foods not normally eaten raw, and products fortified for the US, shall stay out of the default lists. ✓

## 3. Results

- **NUT-301** Each nutrient shall be shown against its target and limit as a bar that starts at zero, with the other
  two standards marked where they differ. ✓ (the scale)
- **NUT-302** A missing value shall be "NA", never zero. A result that missing data could change shall be "unclear" or
  "at least", not short or within the limit. ✓
- **NUT-303** A target shall count as met from 99.5% of it, and the search shall use the same rule. ✓
- **NUT-304** Each result shall show where its food values and targets come from.
- **NUT-305** Vitamin D shall be shown on its own line and left out of the count, unless the visitor asks to plan for
  it. ✓

## 4. Food Finder

- **NUT-401** Food Finder shall show one food, in any amount, against a day's targets, from every food of every table.

## 5. Planner: suggestions

- **NUT-501** A suggestion shall come as close as it can to every target with a limited number of foods (6 unless
  changed), in practical amounts. ✓
- **NUT-502** It shall never go over an upper limit or outside the calorie range, unless nothing else can be found. It
  shall then be marked as the closest option. ✓
- **NUT-503** No suggestion shall hold an impractical amount of one food, food that isn't eaten as it is (raw meat, dry
  grains), or more than one portion of oily fish a day. ✓
- **NUT-504** Foods the NHS says to avoid in pregnancy or under 16 shall be left out, and the visitor warned if they
  add one themselves. ✓ (left out)
- **NUT-505** Children's portions shall be scaled down. ✓
- **NUT-506** Each press shall add one option, clearly different from those listed. If that isn't possible, it shall
  say so. ✓
- **NUT-507** Familiar foods shall be preferred, but only between suggestions that are almost equally good. ✓
- **NUT-508** A search shall show its progress, be stoppable, and ask after 10 seconds whether to go on or use the best
  found so far.
- **NUT-509** All options shall be compared side by side.

## 6. Planner: recipes

- **NUT-601** Only published recipes from good sources shall be offered, each with a link and a note of how its amounts
  were worked out. ✓
- **NUT-602** "Only combinations that include a recipe" shall be on at first. The day is then one or more recipes, with
  loose foods only where needed. ✓ (that a recipe is included)
- **NUT-603** A recipe shall be used as one to two servings, in halves, and not in suggestions for children. ✓ (the
  servings)
- **NUT-604** Every recipe shall work with any mix of food tables, and follow the visitor's diet. ✓ (the tables)
- **NUT-605** Each recipe shall carry food safety steps from a cited source, and say that cooking losses aren't
  counted.
- **NUT-606** There shall be no limit on how many recipes a day holds.

## 7. Planner: build your own

- **NUT-701** The visitor shall be able to add foods and amounts and see the day measured as they go.

## 8. Keeping the work

- **NUT-801** Settings shall be kept in the page address and, if the visitor asks, in a file or on their device. Older
  links shall keep their meaning. ✓ (the address)
- **NUT-802** One option, or everything at once, shall be savable as one HTML file that works offline, with its
  references, and with no scripts or connections. ✓

## Known gaps

- Free sugars aren't assessed, because the tables don't separate them.
- The Blended table was matched automatically, without a person checking it.
- Some searches, mostly for US targets, take longer than 10 seconds.
- Other open points are in `README.md`.
