# What should I wash with?: requirements

What the tool shall do, written from what it did on 2 January 2027. Requirements shared with other tools are in
[`docs/REQUIREMENTS.md`](../../docs/REQUIREMENTS.md), which also explains the IDs and the ✓ (an automated test checks
it). Reasons are in [`DECISIONS.md`](DECISIONS.md).

**Purpose.** Help someone choose a detergent, conditioner and temperature for what they wash and who is at home, and
see which laundry advice to believe.

**Not in scope.** Brands, hand washing, stain treatments and tumble dryer sheets.

The shared requirements for everyday-choice tools apply here (`docs/REQUIREMENTS.md`, section 5, first part).

## 1. Find yours

- **WASH-101** The visitor shall be able to tick what they wash, who is at home and what matters to them.
- **WASH-102** It shall start with whites, colours, towels and softer clothes ticked, so a useful answer shows straight
  away. With nothing ticked it shall give advice for most washing. ✓
- **WASH-103** The answer shall be a card each for detergent, form (powder, liquid or capsules), conditioner and
  temperature, each with a heading and its reasons. Any combination of two ticks shall give complete cards that don't
  repeat themselves. ✓
- **WASH-104** The answer shall open by saying that the care label comes first.
- **WASH-105** There shall be no scores: a statement shows when its condition is met, and the methods page lists every
  statement with its condition.

## 2. Rules that protect people and clothes

- **WASH-201** When wishes clash, the safer one shall win. Skin problems shall give "Skip it" for conditioner even if
  softer clothes is ticked. ✓
- **WASH-202** Capsules shall never be suggested with a young child, or an adult with dementia or a learning
  disability, at home. ✓
- **WASH-203** Conditioner shall be ruled out on towels, sportswear, waterproofs, and children's nightwear or
  flame-resistant items. ✓ (nightwear and towels)
- **WASH-204** Wool or silk on its own shall never get bio detergent, bleach or a hot wash. ✓
- **WASH-205** Powder with bleach shall never be named for colours. ✓
- **WASH-206** Conditioner shall be skipped by default, and someone who wants softer clothes shall be offered other
  ways first. ✓

## 3. Do experts agree?

- **WASH-301** Common laundry claims shall be listed with a verdict, a short answer, and who says what with sources. ✓
  (the sources)
- **WASH-302** A claim shall be called agreed only if at least two bodies say the same and none was found against it.
  The claim on sanitiser, which rests on one consumer body, is the only exception, and the methods page says so.
- **WASH-303** A claim experts disagree on shall show more than one view. ✓

## 4. Machines

- **WASH-401** The tab shall compare a washer-dryer, two machines with a heat pump dryer, and two with a condenser
  dryer, and suggest one, or a line or airer, from three ticks: room for two, drying most weeks, big loads. ✓
- **WASH-402** Running costs shall be the sums of Which?'s published figures, dated, and not a calculator. ✓ (the sums)

## Known gaps

- Running costs use January 2027 UK electricity prices and will go out of date. Other gaps are in `README.md`.
