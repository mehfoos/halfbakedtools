# Nutrient planner

Two pages built from the same parts. **Food Finder** (the main page) shows one food, in any amount, against a day's
UK, US or EU nutrient recommendations. The **Planner** suggests a small number of everyday foods, with practical
amounts, that together come as close as possible to those recommendations without exceeding upper limits, or lets
visitors build their own day and see how it measures up. Live at https://halfbakedtools.com/tools/nutrient-planner/
(Planner) and https://halfbakedtools.com/tools/nutrient-planner/finder/ (Food Finder).

## Status and next (19 Dec 2026)

- **19 Dec 2026, batch 20 (NOT live; preview awaiting the owner's OK, https://claude.ai/artifact/ESS3xUN41oXzFYqFkypCg7):** 16 recipes (142): 9 NHS Healthier Families (banana and apricot bagels, grilled plantain with salsa, Mediterranean vegetable sandwiches, orange and sultana milk pudding, spaghetti carbonara, plum and peach grills, sweet potato chips with salsa, tropical fruits with banana dip, pasta salad on lettuce) and 7 Canada's food guide (Cajun lentil soup, okroshka, ginger scallion noodles, pho, mapo tofu with chicken, grilled flank steak with BBQ vegetables, peach, chickpea and halloumi salad). 10 vegetarian (3 vegan). Owner's copies filed; every ingredient line checked against the page. See DECISIONS 2026-12-19. Speed (3 options, woman of 35): US default 33 → 8.5 s (the slow third option is gone with no code change); USDA + CoFID 7.4 s; Blended + all ten 7.9 s; UK, EU 1 to 2 s; vegan 9 to 17 s; every option finished.
- **19 Dec 2026, batch 19 (live 19 Dec, owner approved the preview, https://claude.ai/artifact/ESS3xUN41oXzFYqFkypCg7):** 23 recipes (126): 11 NHS Healthier Families (English breakfast muffins, eyeball meatballs, turkey burgers, pepper and onion melts, salmon and courgette bagels, turkey sarnie with coleslaw, chicken and vegetable parcels, Caribbean chicken salad, fast chicken noodle soup, no-pastry mini mushroom quiches, Bajan cou cou with spicy fish) and 12 Canada's food guide (shakshouka, spaghetti and turkey meatballs, turkey stir-fry, macaroni and cheese with vegetables, tomato and ricotta pasta, pineapple ginger chicken, pork and apple skillet dinner, chicken noodle soup, cheesy broccoli toast, tuna and tomato salad, chickpea and carrot salad, braised lentils with greens). 8 vegetarian (1 vegan). Owner's copies filed; every ingredient line checked against the page. See DECISIONS 2026-12-19. Still blocked: fish fillets and drumsticks given by count, frozen mixed vegetables and Greek yoghurt by volume (no USDA cup weight), cooked broccoli by the cup, whole butternut squash, baby bok choy, crumpets, baguette, roast beef slices, mixed-bean and lentil tins, parsnips. Speed: (3 options, page-like steps, woman of 35; 126 recipes against 103): US default 15 → 33 s (first option 1 → 2 s; the third 6 → 23 s, the same on a repeat, its variety rounds time out with the bigger recipe pool, none of the new recipes in it); USDA + CoFID 14 → 4 s; Blended + all ten 17 → 13 s; UK, UK vegan, EU, man of 60 vegan about 1 s → 1 to 2 s; every option finished.
- **19 Dec 2026, batch 18 and tins in mL (live 19 Dec, owner approved the preview, https://claude.ai/artifact/ESS3xUN41oXzFYqFkypCg7):** 28 recipes (103): 22 NHS Healthier Families (mostly meat and fish mains: chicken jalfrezi, keema, fish pie, kedgeree, jambalaya, lamb and leek bake, ...) and 6 Canada's food guide (4 vegan: chickpea and kale curries, tofu masala, breakfast soup; curried chickpea salad; turkey chili). New rule (owner, 19 Dec): a tin sized in mL = mL ÷ 236.6 × USDA's cup weight of the tinned food, then the drained share. Owner's copies filed; every ingredient line checked against the page. See DECISIONS 2026-12-19. Still blocked: tinned lentils, black and white beans (no USDA drained share), parsnips (no count weight), chicken on the bone, fish fillets given by count, curry pastes, chutney, self-raising flour, sausages, vegetarian mince. Speed (3 options, page-like steps, woman of 35; 103 recipes against 75): US default 13 → 15 s; USDA + CoFID 10 → 14 s; Blended + all ten 13 → 17 s; UK, UK vegan, EU, man of 60 vegan 1 to 4 s → about 1 s; every option finished.
- **19 Dec 2026, batch 17, faster recipe searches, load fix (live 19 Dec, owner approved the preview, https://claude.ai/artifact/ESS3xUN41oXzFYqFkypCg7):** 8 recipes (75): 5 NHS mains and the 3 Canada breakfasts held back earlier. The search now counts a recipe's nutrients as the report does (an ingredient with no value adds nothing; before, the recipe had none), later options stop once they match the first option's proven cost, and the variety steps are compared in cost (with recipes on all three always ran). Measured, 3 options: US default 77 → 13 s; USDA + CoFID 203–336 → 10 s; Blended + all ten 456–497 → 13 s; UK, EU, vegan 1 to 5 s. Also fixed: pressing "Suggest" before the food data had loaded gave a wrong plan with "NA" recipe cards. See DECISIONS 2026-12-19.
- **19 Dec 2026, recipe batches 15 and 16 (live 19 Dec, owner approved the preview, https://claude.ai/artifact/ESS3xUN41oXzFYqFkypCg7):** 9 published recipes (67): NHS classic vegetable soup, herby pasta with veg, fruity French toast, healthier full English breakfast, baked potatoes with mince, tomato pancakes, Asaro potato porridge, baked tomatoes on toast; Canada's caprese muffin-tin frittatas. Owner's copies filed and lines checked word for word in Chrome. Speed (3 options): US default 103 → 77 s; USDA + CoFID 178 → 203 s; Blended + all ten 250 → 456 s (no single recipe causes it); UK, EU, vegan unchanged. Held: three small Canada breakfasts that slowed USDA + CoFID (first option 130 s instead of 25 s), owner's call. See DECISIONS 2026-12-19.
- **13 Dec 2026, faster searches with mixed food tables (owner approved the preview 13 Dec, https://claude.ai/artifact/ESS3xUN41oXzFYqFkypCg7):** the search shows sooner that no better plan exists. Cause: in a mix each table holds different nutrients, so recipes lose values and more loose foods are needed, and the solver's bound stayed low. Fix: cover rows, a search limited to fewer loose foods below the plan's cost (same answers and tolerance), and the two side-by-side searches on the old and new model. Measured (15 settings × 3 options, page-like steps): 3,664 → 1,315 s; US with USDA + CoFID and Blended + all ten now finish every option (none did within 90 s); US default 7/17/353 → 13/17/82 s. See DECISIONS 2026-12-13. Also fixed (owner, 13 Dec): with recipes on, each loose food cost the search 0.04, not the documented 0.02, since 28 Nov (added twice to common foods); now 0.02 once.
- **12 Dec 2026, any combination of food tables (owner approved the preview 12 Dec, https://claude.ai/artifact/A3hqhh9t27ntDUqf3jfTuA):** one row of tick boxes (Blended and the ten tables, at least one) replaces the table buttons and the "Also add foods from" boxes that only showed with Blended. Default unchanged. Measured (one suggestion, woman of 35, recipes on): all 57 recipes usable in every mix (vegan 22; measured before the pilau made 58); UK targets 1.4 to 5.6 s for every mix tried; US targets with USDA plus other tables don't finish within 10 s (the page then offers "Search longer" or the combination found so far); Blended with all ten was already possible and as slow. See DECISIONS 2026-12-12.
- **11 Dec 2026, faster searches (owner approved the preview 12 Dec, https://claude.ai/artifact/A4goAmN71Bpuqnm1QP5Qq2):** with more than 120 foods two searches run side by side, the usual one and one that starts from a plan found among 120 shortlisted foods; the first to finish is used. "Search longer" continues from the best plan found so far. Same rules and stopping point, so plans differ only among equally good ones. Cause and bench in DECISIONS 2026-12-11. Measured (sandbox, page-like 10/30/90 s steps): US with recipes, first option 36 → 17 s, second 75 → 17 s; EU vegan second 26 → 14 s; vegan within ±7 s of before; over 14 settings × 3 options, 2,092 s → 1,677 s in all, 20 faster, 6 slower, 16 the same. Pigeon peas pilau added back 12 Dec (58 recipes; owner's copy filed, lines checked word for word in Chrome).
- **10 Dec 2026, batch 14 (live 10 Dec):** 4 NHS recipes (57): vegetarian Jamaican rundown (vegan), crispy potato fritters with salsa, scrambled eggs on mega-mushrooms, pasta ratatouille bake. Pigeon peas pilau was mapped but left out: with it, US targets with "Search longer" took 72-132 s instead of 41 s. Owner's copies filed and lines checked word for word in Chrome (10 Dec). Next: more batches; vegan mains and breakfasts are still few.
- **10 Dec 2026, recipes from any table, rules for amounts without a size, batch 13 (owner approved the preview 10 Dec, https://claude.ai/artifact/13JwSCtoULy4R6WFaHAbj7):** (1) recipes no longer depend on the food tables picked: an ingredient none of the loaded tables holds uses its own single-table food (`data/recipes/ingredients.json`), named under "About these foods"; every recipe is usable under every table (default food data before: UK 30 of 46, US 22, EU 4). (2) Amounts without a size, owner's choice: tin 400 g (BNF), handful of a vegetable 40 g (European Commission table, Luxembourg), gravy granules by USDA's dry gravy spoon weight. (3) Batch 13: 7 NHS recipes (53). Owner's copies filed and lines checked in Chrome (10 Dec); none pending. Next: more batches (beef curry and rundown need mango chutney and cho cho, which may not be in any table). Export of several options is another thread's work.
- **10 Dec 2026, "Export all as HTML" (owner approved the sample 10 Dec, https://claude.ai/artifact/WM8ZuMWE8eHPE2NdRMvntN):** one offline file with every suggested option listed, the "Build my own" day if it has foods, and the comparison table; each keeps its show/hide sections, charts, recipes and references. Exported files now embed the site's fonts. See DECISIONS 2026-12-10.

- **10 Dec 2026, cooking note on recipes (owner approved the preview 10 Dec, https://claude.ai/artifact/RReJEGsxCRstdyBnRmBNQ8):** a star on each recipe's values points to one note under the recipes saying foods are counted as weighed and cooking losses are not taken off; methods page recipe count fixed (46).
- **8 Dec 2026, biotin, molybdenum and chloride, fat and carbohydrate ranges, closest option (owner approved preview v17, https://claude.ai/artifact/9s5orUBy9Nt7xn2tD2WGwJ):**
  the three nutrients are read from the tables that give them, blended, with US, EU and UK targets from the archived
  sources (EU chloride: EFSA 2019, owner's copy filed), and suggestions plan for them; US and EU fat and carbohydrate
  ranges have both ends (US carbohydrate RDA as a floor); when nothing can be found the closest option is offered.
  Known cost: the US default search takes about 37 s (the page asks to search longer after 10 s). See DECISIONS 2026-12-08.

- **8 Dec 2026, bar charts replace the radar charts** (owner approved the preview, https://claude.ai/artifact/88mjTZY5nQkoRXHFmtSy3Z; `web/bars.ts`, `web/chart-axes.ts`). UK and EU upper limits are the US National Academies ones (the UK has no complete set), as the tap detail's citations show.

- **7 Dec 2026, quick wins from the owner's plan review (preview v15, awaiting OK):** recipe box ticked by default
  (not for children), At a glance chart and key open in each option, "Suggest more" also under the list, rename an
  option from "More", links open in a new tab, save/share buttons the same size. Review of the full 8-point plan:
  https://claude.ai/artifact/1xBqcpeYnQekoQy6EZ3Mds. **Waiting for the owner to discuss:** any combination of food
  tables (recipes usable today depend on the tables loaded: UK default 30 of 46, US 22, EU 4), and whether to cap
  recipes per day (the first UK option with recipes on had 5 recipes).

- **Current state:** the Blended table carries its own Early version caveat. Food data defaults to Blended plus the standard's own table (UK
  CoFID, EU BLS 4.0, US USDA); tick boxes add others. "Suggest a combination / Suggest another" adds one option per
  press, all compared at the bottom; "Only combinations that include a recipe" uses 142 published recipes (102 NHS, 40 Canada's food guide)
  (`RECIPES-DESIGN.md`), each linked, with cited food-safety steps (`pipeline/recipes/safety.json`).
  Last visible change 5 Dec (recipes may use foods outside the food list unless switched off, which made the recipe
  search about 3 s instead of timing out; batches 5 to 12: 46 published recipes); preview used for approval:
  https://claude.ai/artifact/9s5orUBy9Nt7xn2tD2WGwJ (version 14; build with `SITE_BASE="/__BASE__/"`, relative paths).
  A vegan day now finds a recipe combination (about 2 s); EU defaults and a vegan man of 60 still reach the 10 s limit.
- **Export to HTML (5 Dec, 14:00):** "Export plan as HTML" in a "More" menu on each suggested option (one offline file: foods, results, recipes, notes, settings, cited references; no scripts, a policy blocking all loads). Owner approved the sample file; live since 5 Dec. "Build my own" is covered by "Export all as HTML" (10 Dec, above).
- **Owner's copies (6 Dec):** every recipe page has a filed owner's copy; none is pending. Each recipe's ingredient
  lines and servings have been compared with its page in the owner's Chrome and match (batch 12 on 6 Dec).
- **Not doing (5 Dec):** cooking losses for recipe vitamins. Recipes keep the tables' raw values, as the methods page
  says (`DECISIONS.md`, 2026-12-05); since 10 Dec a starred note on the recipes says so too.
- **Next:** more published recipes in batches (NHS Healthier Families has 184; USDA MyPlate Kitchen allows reuse with
  attribution), vegan dishes first (NHS has few vegan recipes with usable amounts, so Canada's food guide, 141 recipes with metric amounts, is the vegan source for now; myplate.gov did not load on 5 Dec), then tofu, beef, oily fish and mushroom dishes. Fish given only as fillets needs a
  decision (USDA fillet weights are whole fillets; no raw cod or salmon in the Planner tables).
- **Open:** cite the NHS portion sizes (80 g / 30 g) behind the amount caps; decide on bran (70–140 g), rose hip
  (up to 240 g) and roasted buckwheat groats in suggestions; Fineli fibre (FIBC vs FIBT), vitamin D forms and
  CHOAVL; KFCDb has no documentation; BLS names that still don't match (for example "ultra-heated" skimmed milk);
  the FSANZ licence's unspecified "additional term"; the manual USDA refresh workflow commits as
  github-actions[bot].
- **Not added (survey, 17 Nov 2026):** Brazil TBCA, India IFCT, Thailand (copyright); EU FCDB (no download); EFSA
  2013 (15 nutrients); China (book); South Africa SAFOODS; Malaysia; ASEAN 2000; Norway (no amino acids); New
  Zealand (terms unclear); FAO uFiSh/uPulses; Sweden (API only, skipped by the owner). Possible later: Kenya 2018,
  West Africa 2019.

## Files

```
tool.json             name, summary, status, pages
pages/index.astro     the Planner (the tool's main page)
pages/finder.astro    Food Finder: one food against the daily targets
pages/methods.astro   methods, sources, verification status and limitations
components/           page parts shared by the Planner and Food Finder pages (about you, food list, save or share)
web/                  browser code and tests (see "Code map" below)
references.json       references, in citation order
VERIFICATION.md       what was checked against which document, and when
data/
  foods/              food snapshot built from USDA FoodData Central + match report
  targets/            UK / US / EU targets (generated)
  meta.json           when the snapshot was built
pipeline/             Python (standard library only)
  build_foods.py      downloads USDA data, builds data/foods/
  build_targets.py    writes data/targets/ from the tables in targets/
  targets/            reference intakes transcribed from the official tables, one file per standard
                      (uk.py, us.py, eu.py; common.py: shared helpers, WHO amino acids); edit here, not the JSON
  foods_catalogue.json  curated common foods and how each matches a USDA record
  auto_foods.py       rules for adding the other USDA foods (categories, UK names, portion caps)
  nutrients.json      nutrient keys ↔ USDA nutrient ids
  check_age.py        is the snapshot due for a refresh?
  crosswalk/          links from planner foods to records in other food tables (UK CoFID, ...), reviewed by
                      hand; method in crosswalk/README.md. Not merged into foods.json yet
  tables/             two food files per national table, all equal (tables/README.md); tables.json lists them;
                      build_index.py -> data/foods/tables.json, index.json. cofid.py -> foods-cofid(-more).json.
                      Built but not offered on the page
  blend/              the blended food database (blend/README.md); planner_pack.py -> data/foods/foods-blend.json,
                      the beta "USDA + UK CoFID, blended" source on the page
```

## Code map (`web/`)

Calculations are in plain modules that never touch the page, each with tests beside it. The page code is in `web/ui/`,
one file per section of the planner.

```
main.ts          entry point: loads the data, wires the sections together
solver.ts        targets -> numbers for one person; builds the mixed-integer programme; picks plans
highsSolver.ts   runs the programme with HiGHS (WebAssembly); time limit and tolerances
worker.ts        runs the search off the main thread
profiles.ts      which age band of a standard fits a person; calories; reference weight
person.ts        settings -> the person's standard, calorie range, weight and targets
foods.ts         the food list: presets, diet filter, search, foods to avoid, child portions, familiarity
plan-input.ts    settings + chosen foods -> what the optimiser is given (the rules applied before a search)
analysis.ts      a day's foods measured against the targets (met, short, over, not checked)
chart-axes.ts    a day's report -> the axes of the radar charts
radar.ts         draws a radar chart as SVG
state.ts         settings: defaults, link encoding, file export/import, opt-in remembering
export.ts        "Export plan as HTML" / "Export all as HTML": the offline page (policy, reference list, fonts, making markup inert)
*.test.ts        tests (run with `npm test`)
finder.ts        Food Finder's entry point (main.ts is the Planner's)
ui/boot.ts       start-up shared by the pages: load the data, then create the state and charts
ui/app.ts        shared state for the page: data, settings, and the values derived from them
ui/you.ts        section 1: about you, and "Fine-tune targets"
ui/food-list.ts  section 2: choose foods
ui/suggest.ts    section 3: suggest foods for me
ui/builder.ts    section 3: build my own
ui/report.ts     a day's results as HTML (used by both modes)
ui/charts.ts     charts on the page: zoom, compare, "which foods provide" tables
ui/notices.ts    advice and caveats shown with results, each with its reference
ui/share.ts      copy link, export/import, remember on this device
ui/export.ts     "Export plan as HTML" (one option) and "Export all as HTML" (every option and the builder's day): gathers them, settings and references
ui/export-fonts.ts the site's fonts as data: addresses, loaded only when someone exports
ui/dom.ts        small helpers: element lookup, escaping, number formatting
ui/page.css      the pages' styles (shared)
```

Where to change things:

- a target or its source: `pipeline/targets/<standard>.py` (never the generated JSON), then `VERIFICATION.md`;
- a rule about which foods or amounts are allowed: `foods.ts` and `plan-input.ts`;
- the optimiser's objective or constraints: `solver.ts` (`buildLp`);
- wording of advice shown with results: `ui/notices.ts`; every factual statement needs a `cite("id")`.

## Building the data

```bash
python3 -I tools/nutrient-planner/pipeline/build_targets.py
python3 -I tools/nutrient-planner/pipeline/build_foods.py     # downloads ~10 MB from USDA
python3 -I tools/nutrient-planner/pipeline/blend/blend.py      # then planner_pack.py (see pipeline/blend/README.md)
python3 -I tools/nutrient-planner/pipeline/blend/planner_pack.py
```

## First-time setup

1. Create the issue labels `data-refresh` and `nutrient-planner`. The planner's "Request a data refresh" link opens
   an issue with both, for a maintainer to handle by hand.
2. Run Actions → *Nutrient planner: refresh food data* with *force* ticked. It downloads the USDA data, commits
   `data/foods/`, archives the raw files as a release and redeploys. Then read `data/foods/match_report.md` to check
   each food matched the USDA record you'd expect; fix any in `pipeline/foods_catalogue.json` and run it again.

## Ongoing

- No food table is updated automatically (owner's decision, 22 Nov 2026): a new release can change its format or
  add files, so it is checked by hand first. Updates start from an issue, which anyone can open with the planner's
  "Request a data refresh" link. For USDA, after checking, run *Nutrient planner: refresh food data*
  (`.github/workflows/nutrient-planner-refresh.yml`, manual only; tick *force* if the snapshot is under 90 days old).
