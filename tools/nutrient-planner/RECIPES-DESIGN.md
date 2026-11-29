# Recipe suggestions: design note (draft, 27 Nov 2026)

Status: proposal for the owner. Nothing here is built yet.

## Goal
After the Planner suggests foods (or a person builds a day), show a few recipes that use those foods, with each
recipe's nutrients worked out from the same food tables, so the numbers stay traceable.

## Where the recipes come from
| Option | Licence | Fit |
|---|---|---|
| Recipes written for this site | Ours to choose | Best: no third-party terms; method text in our own words |
| Wikibooks Cookbook | CC BY-SA 4.0 (most text dual-licensed with GFDL) [1] | Usable with attribution; an adapted recipe must be shared under the same licence, so recipe files from it would carry CC BY-SA |
| Recipe1M+ | CC BY-NC-SA 4.0 [2]; download terms say research, not commercial use [3] | Excluded: non-commercial terms clash with a possible side business, and the recipes were scraped from other sites |
| Recipe websites | Copyright of each site | Excluded |

A list of ingredients is factual; the method text and the selection are what's protected, so even our own recipes
write the method in our own words. Proposal: start with about 30 recipes written for the site; Wikibooks only for
recipes we adapt and attribute.

## Recipe format
One file per recipe in `tools/nutrient-planner/recipes/` (JSON, diffable):
- `id`, `title`, `servings`, `source` (ours, or the Wikibooks page and revision, with licence), `method` (short steps).
- `ingredients`: each with a food id from a table (`table:code`), the weight in grams, and whether the weight is
  raw or as served. Optional ingredients and substitutes marked.
- Tags worked out from the ingredients, not typed by hand: diet (vegan, vegetarian) and allergens (from the foods'
  categories and names), so a recipe can't claim to be vegan while holding egg.

## Nutrients of a recipe
- Prefer a table entry for the ingredient as cooked (for example boiled lentils, not dry). Then the recipe is a
  plain sum, with no cooking factors.
- Where only the raw entry exists, apply the USDA Table of Nutrient Retention Factors, Release 6 (2007), public
  domain (CC0 on data.gov) [4], and a weight change for cooking. The source for the weight change is still to be
  chosen and checked; until then, such ingredients are refused by the build rather than guessed.
- Missing values stay NA: a recipe's total for a nutrient is NA if any ingredient that matters for it is NA, with
  the same caveats as the foods.
- Which table: the Blended food where one exists, else a named table; shown per ingredient on the recipe. Built 29 Nov 2026: each ingredient has `food` and `alt` keys (Blended id, `usda:<FDC id>`, `<table>:<code>`); the build adds a Blended food's member records; the page uses the first loaded alternative (`resolveRecipe`). Recipes are not tied to the Blended table (owner, 29 Nov): writing them from Blended, CoFID, BLS and USDA first is only a scoping step; all tables are the goal.

## How the Planner shows them
- **Built (28 Nov, after the owner's review):** only a tick box. Unticked, no recipe is shown anywhere. Ticked, each
  recipe is one more food for the solver (`recipeFood`): servings in halves up to three, values per 100 g from its
  ingredients (a nutrient any ingredient lacks left out). Every option needs at least one recipe serving and must meet
  every target; there are no meal slots and no meal labels (the `meal` field was removed from the recipe format on 28 Nov). Loose foods are allowed only if they can be eaten as they are
  (`eatableAsIs`) and cost the search a little, so recipes come first. Results are expanded back into ingredients
  (`expandIds`), so totals, ranges and notes are worked out food by food. Recipes with a capped ingredient (oily fish),
  or an ingredient that is off, outside the diet or to be avoided, are not offered; not offered for children's portions.
- **Dropped:** the "recipe ideas" panel (recipes covering at least half of an option's foods): the owner saw no value in
  a recipe that covers only part of a day.
- **Recipe-writing rule:** list each ingredient in the state it is eaten in (a cooked food's own entry where the table
  has one), so the table's values allow for that cooking. Cooking together in one dish is not modelled (stated on the
  methods page).

## Checks
Tests that every ingredient id exists in its table, that weights and servings are positive, that tags match the
ingredients, and that a recipe's totals equal the sum of its ingredients. Each recipe's nutrients reviewed against
a hand calculation for the first ten. The methods page gets a section and a Changes entry when it ships.

## Effort (estimate)
Version 1 with 30 recipes: a few days, most of it writing and mapping recipes. Version 2: about a week more.

## Owner's answers (27 Nov 2026, 23:05)
- **Sources:** any openly licensed or factual recipe source may be used, linked and cited. No copy goes in the
  repository or the `source-archive` release: a recipe gives no numbers in a visitor's result (the nutrients come from
  the food tables), so AGENTS.md principle 3 already doesn't call for one. The owner's private copy (Google Drive,
  recorded by file name and SHA-256) still applies, as for every source.
- **Pilot:** start small. The aim is a Planner tick box, "only foods that make up recipes": the day is then one or
  more recipes (several meals) that together use the suggested foods. This is version 2 above, and needs a larger
  library than the pilot.
- **Weights:** as cooked by default, unless the recipe says raw; the table entry must match the state the recipe uses.
- **Allergens:** list the ingredients; no separate allergen claim. Cooking doesn't make an allergen safe, so the
  state doesn't change this. Ingredients that are themselves made of several foods (bread, pesto, stock) are listed
  with a note to check the packet, because their allergens aren't in the name.

- **Loose foods:** with the tick box on, a day may also hold loose foods outside recipes (a glass of milk).
- **Pilot:** 30 recipes, then about 100. The owner (28 Nov) wants no meal labels: a recipe is a dish, and a single food (a glass of milk, a banana) is a valid item; the ten written so far are all breakfast-type dishes, so the next ones are chosen to be varied (vegetables, fish, pulses, wholegrains) so that sets can meet every target.

## Growing the library
1. **Pilot, 30:** format, mapping, "ideas using these foods" panel; owner approves a preview.
2. **About 100:** enough for the tick box to find days for the default settings of each standard; the build reports
   how often it finds one for each diet (omnivore, vegetarian, vegan), and recipes are added where it fails.
3. **Beyond:** add recipes where the report shows gaps (diets, foods the Planner often picks that no recipe uses);
   each batch committed and checked on its own.

## References
[1] Wikibooks, "Wikibooks:Copyrights". https://en.wikibooks.org/wiki/Wikibooks:COPY
[2] MIT DSpace, "Recipe1M+: A Dataset for Learning Cross-Modal Embeddings for Cooking Recipes and Food Images",
    terms of use. https://dspace.mit.edu/handle/1721.1/130340
[3] Cadene, recipe1m.bootstrap.pytorch, README (download terms). https://github.com/Cadene/recipe1m.bootstrap.pytorch
[4] USDA ARS, "USDA Table of Nutrient Retention Factors, Release 6 (2007)", data.gov.
    https://catalog.data.gov/dataset/usda-table-of-nutrient-retention-factors-release-6-2007
