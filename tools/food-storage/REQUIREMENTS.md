# How long does food keep?: requirements

What the tool shall do, written from what it did on 2 January 2027. Requirements shared with other tools are in
[`docs/REQUIREMENTS.md`](../../docs/REQUIREMENTS.md), which also explains the IDs and the ✓ (an automated test checks
it). Reasons are in [`DECISIONS.md`](DECISIONS.md).

**Purpose.** Show someone with food at home how long public bodies in different countries say it keeps.

**Not in scope.** Saying whether a particular food is safe, or working out a limit of its own.

The shared requirements for everyday-choice tools apply here (`docs/REQUIREMENTS.md`, section 5, first part).

## 1. Choosing

- **FOOD-101** The visitor shall be able to choose a food, fridge or freezer, and their country. It starts with
  leftovers in the fridge and no country.
- **FOOD-102** Choosing a country shall move it to the top and mark it, without changing any time. If that country
  gives no time, the page shall say so.
- **FOOD-103** "All foods" shall list every food with its shortest and longest time and how many countries give one.
  Choosing a food there shall open it.

## 2. Times

- **FOOD-201** Each food shall show every body's time, with the country, the body, its source and any condition it
  sets. Each body shall appear once per food. ✓
- **FOOD-202** The heading shall be the range from the shortest to the longest advice, never a "safest" figure. ✓
- **FOOD-203** A time that needs a fridge at 0 to 3 °C shall say so, and be left out of the heading and the All foods
  table. ✓
- **FOOD-204** Bars shall start at zero and run to the longest time for that food, shortest first. Where a source gives
  a range, both ends shall be shown.
- **FOOD-205** The fridge temperature each body assumes shall be shown where it gives one.

## 3. Conditions

- **FOOD-301** What the fridge times depend on shall be shown above them: the use-by date, quick chilling for cooked
  food, how cold the fridge is, and who should take extra care.
- **FOOD-302** Eggs shall have their own wording, because the best before date on the box comes first.
- **FOOD-303** Leftovers shall point to the shorter time for rice and pasta.
- **FOOD-304** Freezer times shall be explained as mostly about quality, with how soon to eat food once it has
  defrosted.
- **FOOD-305** The page shall say that no person or food safety expert has checked the times.

## 4. Sources

- **FOOD-401** Sources whose terms limit copying shall have only their times restated, in the site's own words, with a
  link.
