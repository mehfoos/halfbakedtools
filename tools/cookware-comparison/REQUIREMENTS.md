# Compare pots, pans and containers: requirements

What the tool shall do, written from what it did on 2 January 2027. Requirements shared with other tools are in
[`docs/REQUIREMENTS.md`](../../docs/REQUIREMENTS.md), which also explains the IDs and the ✓ (an automated test checks
it). Reasons are in [`DECISIONS.md`](DECISIONS.md).

**Purpose.** Help someone choosing a pan or a food container see what each material is good for and what it can pass
into food.

**Not in scope.** Brands, an overall "best" or "safest", utensils, price, lifespan, environmental impact and plastic
particles.

The shared requirements for everyday-choice tools and for tools that put choices in order apply here
(`docs/REQUIREMENTS.md`, section 5).

## 1. What it covers

- **POT-101** There shall be two lists, pots and pans, and dishes and containers, each with its own materials and its
  own wishes. It starts with pots and pans.
- **POT-102** A wish that belongs to the other list shall be ignored. ✓
- **POT-103** There shall be three tabs: Find one, Compare, and What gets into food.
- **POT-104** Every material shall show an "Easily missed" note, such as sticking, brittle glass or rust, even before
  anything is chosen.

## 2. Ratings

- **POT-201** Everyday use shall have three ratings: Suits it, Depends, Doesn't suit it.
- **POT-202** What gets into food shall have three bands of advice, not amounts: Little passes, Take care, Advised
  against. ✓
- **POT-203** A warning from an official, university or consumer body shall always give "Advised against", even if
  another body disagrees.
- **POT-204** Advice that holds only when two conditions meet, such as oily food kept in plastic for long, shall be
  used only when both are chosen. ✓

## 3. Find one

- **POT-301** What gets into food shall be available as wishes as well as in its own tab.
- **POT-302** A condition shall be offered as a wish only if at least three materials in the list have data on it, and
  the page shall say why fatty food is missing. ✓ (the rule)
- **POT-303** A material with no data on what gets into food shall not be placed when that wish is "Important" or "Must
  have", so that a gap never looks like safety. ✓
- **POT-304** "Not enough data to place" shall say that it doesn't mean unsafe or unsuitable.
- **POT-305** Health notes and "Easily missed" shall never change the order.

## 4. Compare

- **POT-401** Pans shall start with stainless steel, cast iron and PTFE; containers with glass, polypropylene and
  melamine. Each list shall keep its own choice.

## 5. What gets into food

- **POT-501** The visitor shall be able to tick how food touches the material: acidic or salty, hot, fatty, long
  contact, worn or scratched. It starts with the first two.
- **POT-502** Every material in the list shall then be shown with its band and the reason for each condition ticked, or
  "No data".
- **POT-503** The tab shall say what the substances could mean for health.

## Known gaps

- Materials and uses without a source, and studies read only as abstracts, are listed in `README.md` and on the methods
  page.
