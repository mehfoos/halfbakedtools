# Verification log for reference values

Each standard's numbers live in its own file in `pipeline/targets/` (`uk.py`, `us.py`, `eu.py`; WHO amino acids in
`common.py`), with table and page references beside each table, so a file can be checked against its document line by line.
This file records when they were checked against the original documents and what changed.
The exact copies of the documents used for checking are kept in [`sources/`](../../sources/), with checksums.

| Standard | Status | Checked against | Date |
|---|---|---|---|
| UK | Checked | Public Health England (2016) *Government Dietary Recommendations*, Tables 1–6 (pages 6–11) | 9 Nov 2026 |
| EU | Checked | EFSA (2017) *Dietary reference values for nutrients: Summary report*, doi:10.2903/sp.efsa.2017.e15121, Tables 1, 2, 3, 5, 7, 9, 11, 17 | 9 Nov 2026 |
| US | Checked | National Academies DRI summary table PDFs: RDA and AI (vitamins, elements, water and macronutrients), chronic disease risk reduction intakes, acceptable macronutrient distribution ranges | 10 Nov 2026 |
| EU sodium | Checked | EFSA (2019) *Dietary reference values for sodium*, Table 12 (page 50) | 17 Nov 2026 |
| US calories | Checked | *Dietary Guidelines for Americans, 2020–2025*, Appendix 2, Tables A2-1 to A2-3 | 10 Nov 2026 |
| Upper limits (all standards) | Checked | National Academies DRI summary tables, tolerable upper intake levels (vitamins and elements) | 10 Nov 2026 |
| Food-label reference intakes | Checked | Regulation (EU) No 1169/2011, Annex XIII Part B | 10 Nov 2026 |
| Amino acids (all standards) | Checked | WHO/FAO/UNU (2007) Technical Report Series 935, Table 23 and section 8.4 (page 150) | 10 Nov 2026 |

## Published recipes (checked 5 Dec 2026)

- Ingredient lines and servings of the five NHS Healthier Families recipes (`pipeline/recipes/source/nhs-*.json`) read
  from each page's own recipe data (schema.org `recipeIngredient`, `recipeYield`) in the owner's Chrome, 5 Dec 2026,
  and copied word for word into each ingredient's `measure.text`; owner's copies `nhs-hf_<page>.html`.
- The nine further recipes (5 Dec 2026) were checked the same way: their ingredient lines compared word for word with
  each page's `recipeIngredient` in the owner's Chrome (four lines in two recipes had been shortened and were
  restored), and all nine give "serves 4".
- Six more recipes (5 Dec 2026, batch 3): ingredient lines compared word for word with each page's `recipeIngredient`
  read in the owner's Chrome; all match, and all six give "serves 4".
- Five more recipes (5 Dec 2026, batch 4): ingredient lines compared with each page's `recipeIngredient` in the
  owner's Chrome; all match apart from two non-breaking spaces stored as ordinary spaces; all five give "serves 4".
- Four more recipes (5 Dec 2026, batch 5): ingredient lines compared word for word with each page's
  `recipeIngredient` in the owner's Chrome; all match, and all four give "serves 4".
- USDA portion weights used for spoons and counts checked with `check_portions.py` against SR Legacy
  `food_portion.csv` (archived zip, SHA-256 b8081729…6fd0, matching `usda-sr`): 99 checked, 0 mismatches.
- 10 Dec 2026, after batch 13 and the tin, handful and gravy rules: `check_portions.py` again, 239 portion weights
  checked (including USDA 171565 "Gravy, brown, dry", tbsp 6 g; red kidney beans drained 266 g of 436 g), 0 mismatches.
  Batch 13 (10 Dec 2026): each recipe's ingredient and not-counted lines compared word for word with the page's
  `recipeIngredient` in the owner's Chrome: all match, and all seven give "serves 4"; the handful lines now counted in
  super scrambled eggs and tuna and potato salad also match. BNF quotation ("Baked beans about half a standard can
  (200g, 162kcal)") checked in the owner's copy, p. 4. European Commission quotation (Luxembourg row) checked on the
  live page in the owner's Chrome and in the owner's copy, 10 Dec.
- Pigeon peas pilau with carrot pickle (12 Dec 2026): `check_portions.py`, 270 portion weights checked, 0 mismatches.
  Its 18 ingredient and not-counted lines compared word for word with the page in the owner's Chrome (visible list
  and `recipeIngredient`, both directions: none missing, none extra); "Serves 4" on the page and in `recipeYield`.
  Owner's copy's SHA-256 from the Drive download matched the value computed in the page.
- Batch 14 (10 Dec 2026): `check_portions.py`, 270 portion weights checked, 0 mismatches. Each of the four recipes'
  ingredient and not-counted lines compared word for word with the page's `recipeIngredient` in the owner's Chrome
  (both directions: none missing, none extra); all give "serves 4". Owner's copies' SHA-256 from the Drive download
  matched the value computed in the page.
- Batch 18 and tins in mL (19 Dec 2026): `check_portions.py`, 496 portion weights checked (now including each mL
  tin's USDA cup weight), 0 mismatches. All 28 recipes' ingredient and not-counted lines and servings compared by
  script with the published lines read in the owner's Chrome (NHS: the page's `recipeIngredient`; Canada.ca: the
  page's ingredient list), both directions; two differences found and fixed (a "150ml water" line in the meatballs
  that is only in the method, removed; the prawn salad's pepper line reworded to the page's). Owner's copies'
  SHA-256 from the Drive download recorded in `references.json`. Unit test for the mL tin rule (540 mL chickpeas;
  grams, a missing cup, or a non-cup portion are refused). Energy and grams per serving looked over for outliers: the
  highest, roast chicken breast with peppers (about 850 g, 710 kcal a serving), follows from USDA's large potato and
  breast weights, stated on the recipe.
- Batch 20 (19 Dec 2026): `check_portions.py`, 708 portion weights checked, 0 mismatches. All 16 recipes' ingredient and
  not-counted lines and servings compared by script with the published lines (NHS: the page's `recipeIngredient`;
  Canada.ca: the page's ingredient list), both directions: all match. Methods rewritten and read against each page's
  steps. Owner's copies' SHA-256 from the Drive download matched the value computed in the page for 15; for the pasta
  carbonara the in-page value was not returned, so the hash recorded is the Drive file's own. Grams per serving: 164 to
  366 g; the highest, sweet potato chips with salsa, is the page's 1 kg of sweet potatoes for 4.
  Speed: `benchrace.mjs` on inputs captured from the built page, 7 settings, 3 options each: US default 8.5 s (33 s with
  126 recipes; repeated twice, 8.5 s each), USDA + CoFID 7.4 s, Blended + all ten 7.9 s, UK 1.4 s, UK vegan 8.8 s, EU
  2.1 s, man of 60 vegan 17.2 s (12.2 s with 126 recipes); no option timed out.
- Batch 19 (19 Dec 2026): `check_portions.py`, 627 portion weights checked, 0 mismatches. All 23 recipes' ingredient and
  not-counted lines and servings compared by script with the published lines (NHS: the page's `recipeIngredient`;
  Canada.ca: the page's ingredient list), both directions; one difference: the cheesy broccoli toast page lists its bread
  line twice (seen on the live page), so one line counts and the repeat is shown as not counted. Methods rewritten and
  read against each page's steps. Owner's copies' SHA-256 from the Drive download matched the value computed in the page
  for all 23, recorded in `references.json`. Grams per serving looked over: 110 to 459 g; the highest, Bajan cou cou
  with spicy fish, is cornmeal, fish and okra at the page's amounts.
  Speed: `benchrace.mjs` on inputs captured from the built page (same foods and targets as the 75-recipe run, 28 more
  recipes), 7 settings, two streams side by side: US default 3 options 12.7 → 14.8 s, USDA + CoFID 10.4 → 14.4 s,
  Blended + all ten 12.8 → 16.7 s, UK 0.9 → 0.9 s, UK vegan 4.0 → 0.9 s, EU 1.4 → 1.1 s, man of 60 vegan 1.2 → 1.0 s;
  no option timed out; plan costs the same except US option 2 (0.000 → 0.001, a near-tie).
- Batch 17 (19 Dec 2026): `check_portions.py`, 345 portion weights checked (with the three Canada breakfasts added
  back), 0 mismatches. The three breakfasts' lines were compared both ways on their Canada.ca pages earlier the same
  day (all match; the egg wrap's cooking spray is in the method, not the list). The five NHS recipes'
  ingredient lines compared word for word with each page's visible ingredient list in the owner's Chrome (both
  directions), and "Serves 4" on each: all match. Two not-counted lines come from the method, not the list, and say so
  (a wholemeal roll with the spiced chicken soup; olive oil on the jacket potatoes' skins).
- Search speed and the recipe rule (19 Dec 2026): `benchrace.mjs` (page-like 10/30/90 s steps, both searches, inputs
  captured from the built page) on 7 settings × up to 3 options, before and after; plans checked to use the same
  rules (a recipe in every option, every checked target met, as the page's report shows: US default option 1, 40 of
  40 checked targets met, 2 can't be confirmed). Unit tests for the floor, the variety steps and the recipe rule.
- Batches 15 and 16 (19 Dec 2026): `check_portions.py`, 323 portion weights checked (with three Canada recipes since
  held back), 0 mismatches. The eight NHS recipes' ingredient and not-counted lines compared word for word with each
  page's visible ingredient list in the owner's Chrome (both directions); the only difference: the tomato pancakes page
  lists "1 teaspoon dried mixed herbs" and "1 pinch ground black pepper", which its `recipeIngredient` leaves out, so
  both were added as not counted. All give "Serves 4". Caprese muffin-tin frittatas: lines compared both ways on the
  Canada.ca page, "Servings 6". Owner's copies' SHA-256 taken from the Drive download.
- Measures from NIST Handbook 44 (2026), Appendix C: 1 fl oz = 29.573 53 mL (p. C-16); 1 cup = 8 fl oz exactly,
  1 tablespoon = ½ fl oz = 3 teaspoons exactly, about 15 mL (p. C-26).
- Food-safety quotes in `safety.json` found word for word on the FSA page and, for rice, in the "Rice" section of
  Food Standards Scotland's "Food storage" page (the old "Rice" address now leads there), 5 Dec 2026.

## Household unit weights (checked 18 Nov 2026)

Checked against the archived USDA SR Legacy download (`FoodData_Central_sr_legacy_food_csv_2018-04.zip`, release
`usda-data-2026-11-08`), file `food_portion.csv`, for each food's matched record. The build now reads these weights
from that file (`usdaPortion` in `pipeline/foods_catalogue.json`), and `data/foods/match_report.md` lists them.

| Food | USDA record (fdc_id) | USDA portion | Weight | Result |
|---|---|---|---|---|
| Wholemeal bread | 172688 | 1 slice | 32 g | **Corrected**: was 36 g, with no recorded source |
| Eggs (hard-boiled) | 173424 | 1 large | 50 g | Matched |
| Bananas | 173944 | 1 medium (7" to 7-7/8" long) | 118 g | Matched |

## Changes made on 17 Nov 2026 (accuracy review; plan in `REVIEW-2026-11.md`)

- **Carbohydrate now excludes fibre.** USDA's "Carbohydrate, by difference" includes fibre; the UK, US and EU targets
  and the food-label layout count carbohydrate without it. The pipeline now subtracts each food's fibre
  (`build_foods.py`, `derive`). 1,315 foods changed, for example cooked lentils 20.13 → 12.23 g per 100 g; no other
  value changed. Before this, carbohydrate was overstated by the amount of fibre (about 50 g a day in a typical
  suggested plan). USDA's definition ("Values for carbohydrate
  by difference include total dietary fiber") is in the Release 28 guide, page 13, now archived.

- **Targets set as a share of energy now follow the day's own calories.** Fat, saturated fat and carbohydrate limits
  (% of energy), EU linoleic and alpha-linolenic acid (% of energy) and EU thiamin and niacin (per MJ) were worked
  out once, for the middle of the calorie range, and applied as fixed gram amounts. A plan at the low end of the range
  could then exceed the percentage while showing as within it (seen: a US plan with 38% of energy from fat shown as
  exactly on the 35% limit). The optimiser and the reports now use each plan's actual calories. A custom target typed
  by the visitor stays an absolute amount.

- **US saturated fat limit added:** less than 10% of calories from age 2 (*Dietary Guidelines for Americans,
  2020–2025*, Executive Summary, page x; checked against the archived PDF). The US standard had no saturated fat limit
  before. No limit is applied at age 1.
- **EU note corrected:** it said US limits were used for saturated fat. No US limit was in fact applied, and EFSA gives
  no number ("as low as possible", summary report Table 2), so the EU standard has no saturated fat limit and the note
  now says so.

- **Vitamin A note corrected (UK and EU).** It said plant vitamin A "may be slightly overestimated". It is the other
  way round: the food data counts carotenes at half the value the UK and EFSA units do (National Academies vitamins
  table, footnote a), so plant vitamin A is understated, by up to half. No numbers changed.
- **EU omega-3 at age 1:** EFSA's adequate intake is 100 mg DHA (summary report Table 2, page 23), not the 250 mg
  EPA+DHA that applies from age 2. Now applied by exact age.

- **NHS advice in food notes now cited and archived.** Checked against the archived NHS pages and reworded to match
  them: oily fish (no more than 4 portions of about 140 g a week; 2 for girls and for women who are pregnant,
  breastfeeding or may have a child one day), red and processed meat (cut down to 70 g a day if eating more than 90 g),
  liver (avoid in pregnancy; weekly liver may exceed recommended vitamin A).

- **Vitamin D no longer steers suggestions** unless the visitor asks (design change; see `DECISIONS.md`). It is still
  reported against its target.
- **Oily fish capped at 140 g a day in total** in suggestions. Oily fish are those the NHS page lists (herring,
  pilchards, salmon, sardines, sprats, trout, mackerel; not tuna): 33 foods. 140 g is the NHS portion size.

- **EU calories now come from EFSA** (summary report Table 1, page 22; re-read against the archived PDF), by exact
  age and sex, at the lowest activity level the table gives (sedentary for adults and under-10s, moderately active
  for 10–17). Before, UK calorie figures were used under the EU standard, and a 51-year-old got the UK figure for
  65–74. Example: woman aged 35, 2,000 → 1,815 kcal. EFSA gives none for 80+, so the 70–79 value is used and
  the page says so.

- **Pregnancy and children:** liver and liver products are left out of suggestions in pregnancy, and swordfish
  (the only one of shark, swordfish and marlin in the food data) in pregnancy and under 16, per the archived NHS meat
  and fish pages. Children's portion limits are scaled by calories (a rule of thumb, not an official figure), and a
  warning is shown for under-18s, stronger for under-5s (PHE Table 3 and 5 notes).

- **"Everything" foods:** 108 US products with added nutrients (enriched, fortified, "with added vitamin …") are now
  flagged "US-fortified" and are not switched on by the "Everything" preset, because US fortification differs from the
  UK's. Dried pulses and uncooked grains are labelled "dry (uncooked weight)". Daily caps lowered for powders (30 g),
  breadcrumbs and crackers (60 g) and condensed milk (40 g). Coconut cream is now classed as vegan.

- **UK folate note added:** the food data's folate unit overstates folic-acid-fortified foods against the UK target
  (National Academies vitamins table, footnote f). No numbers changed.
- **EU sodium now EFSA's own value.** "Safe and adequate intake" from EFSA (2019) *Dietary reference values for
  sodium*, Table 12, page 50 (checked against the archived PDF): 1.1 g at 1–3 years, 1.3 g at 4–6, 1.7 g at 7–10,
  2.0 g from 11 and for adults, including pregnancy and breastfeeding. Used as a level to stay at or below. Before,
  the US limit (2.3 g for adults) was borrowed.

- **Diet label fixed:** "Beans, baked, canned, with franks" contains meat but was listed as vegan (the meat-word list
  missed "franks"). It is now excluded, along with any other non-meat-category food naming franks, frankfurters,
  sausage or wieners (it was the only one).

## Changes made on 10 Nov 2026

- **Amino acids:** the nine values matched Table 23. But Table 23 gives *average* requirements, which about half of
  healthy adults need more than. Section 8.4 says safe levels of intake are 24% higher. The targets now use the safe
  level (for example lysine 37.2 mg/kg instead of 30), consistent with every other nutrient's target, which is set to
  cover nearly everyone. Section 8.5 gives no separate values for older people, so the adult values apply at all adult ages.

- **US vitamins, elements, macronutrients, upper limits, sodium and fat range:** every value matched the National Academies tables. No changes.
- **US calories:** previously approximate bands taken from a secondary source (MSD Manual). Now the exact *Dietary Guidelines* sedentary estimate for the person's age and sex (Table A2-2; Table A2-1 for age 1), with a ±10% default band. The pregnancy and breastfeeding notes now give the guidelines' extra calories (Table A2-3).
- **Food-label reference intakes** (energy 2000 kcal, fat 70 g, saturates 20 g, carbohydrate 260 g, sugars 90 g, protein 50 g, salt 6 g): matched.
- Note: the National Academies table PDFs are marked "prepublication copy: uncorrected proofs" on the publisher's own site.

## Corrections made on 9 Nov 2026

- **UK fibre, ages 4–6:** PHE gives 15 g at age 4 and 20 g at ages 5–6. Previously 15 g was used for the whole band; the band is now split.
- **EU total fat, ages 1–3:** EFSA's reference intake range is 35–40% of energy (not 20–35%). The upper limit is now 40%.
- **EU vitamin E, copper, magnesium (children):** EFSA uses bands of 1–2, 3–9 and 10–17 years. These are now applied by exact age instead of being approximated to the planner's bands.
- **EU iron, girls:** EFSA gives 11 mg at 7–11 years and 13 mg at 12–14 years. Now applied by exact age.
- **EU protein, children:** EFSA gives a value per year of age (Table 3). Now used directly instead of band averages.
- **Default body weights:** now EFSA reference body weights (Table 17) for every standard, instead of rounded guesses.

All other UK and EU values matched the documents.

## Food tables (other than USDA)

| Table | What was checked | Against | Date |
|---|---|---|---|
| UK CoFID 2021 | Nutrient definitions used in `pipeline/tables/cofid.py` (carbohydrate and sugars as monosaccharide equivalents; AOAC fibre; retinol equivalents; vitamin D for meat; vitamin E as alpha-tocopherol equivalents; K1 only; total folate; niacin equivalents; "Tr" and "N" codes) | CoFID 2021 user guide (GOV.UK, March 2021), pages 7 and 10-16 | 18 Nov 2026 |
| UK CoFID 2021 | Food file values for semi-skimmed milk, cod (baked), watercress and farmed salmon (baked) equal the spreadsheet cells; test checks milk iodine | CoFID 2021 spreadsheet | 18 Nov 2026 |
| UK CoFID 2021 | Source defect found: code 13-669 is used for two foods (roasted aubergine and raw watercress); links use code and name | CoFID 2021 spreadsheet | 17 Nov 2026 |
| Facets (`pipeline/blend/`) | Two random samples (58 USDA and 38 CoFID foods) read against their published names; 9 mistakes found and fixed (semi-skimmed milk read as fat-free; a cut named "roast" read as roasted; whole-wheat split; bracketed notes, an ingredient's "nonfat" and "oat bran" read as the food's facets; "extra lean" and "93% lean meat" read as "lean only"; "Beans, baked" read as a cooking method), each now a test. Not a full review: matching (step 3) re-checks every food it links | Published food names in `foods.json` and `foods-cofid.json` | 2026-11-18 |
| Matching USDA–CoFID (`pipeline/blend/matches/cofid.csv`) | All 116 common-food decisions reviewed against the generated evidence (facets, names, and water/protein/fat/sodium/calcium from the archived tables, checksums verified). The 17 Nov crosswalk was re-checked: of its 66 accepted links, 61 stay same, 3 are now equivalent (semi-skimmed and whole milk, and cottage cheese: their fat standards differ) and 2 similar (sardines: packing oil not named by USDA; beef steak: US and UK cuts differ); 13 of its 'none' now record the closest CoFID record as similar (still not blended); the 22 pending were decided (2 same, 20 similar). The review found and fixed 6 more vocabulary errors ("not fortified" read as fortified, canned "in olive oil" as a cooking fat, fat percentages compared as terms, "with peel", "packed in tomato juice", spelling variants). Review: **automated, without manual human verification (beta)**; the owner agreed it may be used with this label | Archived CoFID 2021 spreadsheet and USDA SR Legacy 2018-04 zip | 2026-11-18 |
| Matching rule v2 (all planner foods vs CoFID) | Rule v2 run on the 116 foods reviewed one by one: it never said *same* where the review didn't, and always chose the same record (it found 23 of the 63 same). All 77 of its *same* matches on the other foods read against their published names: 76 correct; 1 mixture ("Vegetables, mixed, frozen") led to the rule now keeping mixtures separate. Similar and none decisions only keep foods separate, so they weren't all read. Review: **automated, without manual human verification (beta)** | Evidence in `matches/evidence-cofid.csv` from the archived tables | 2026-11-18 |
| Definitions USDA–CoFID (`pipeline/blend/components.csv`) | Every definition read from the archived documentation (USDA SR28 Documentation sections on protein, lipid, carbohydrate, energy, vitamins and lipid components; CoFID 2021 user guide sections on each component), checksums verified. Cross-checked on the 142 matched foods: same-definition pairs centre near 1 (protein 0.97; calcium, potassium, phosphorus, niacin, folate 1.00); differing definitions show the documented gaps (UK-factor energy 0.91; vitamin E equivalents 1.26; RE vs RAE 0.48 and 1.33). Thiamin (1.08), B6 (0.96) and pantothenic acid (1.00) show no salt-basis factor, but the documents don't settle it, so they stay apart | USDA SR28 Documentation and User Guide; CoFID 2021 user guide (source-archive release) | 2026-11-18 |
| Blend builder (`pipeline/blend/blend.py`) | Explanations for lentils and semi-skimmed milk read against the published values in both tables; tests check every blended value is the median of the contributions it lists, the foods are exactly the current same/equivalent matches, and a hand edit fails (tried). Found 13 CoFID records whose data are cited as USDA's (counted once). Review: **automated, without manual human verification (beta)** | Archived CoFID 2021 spreadsheet and USDA SR Legacy 2018-04 zip | 2026-11-18 |
| Definitions by standard (`pipeline/blend/standards.csv`) | Each choice read in the archived document it cites: PHE 2016 tables and notes; NASEM RDA/AI footnotes and macronutrients summary; EFSA 2017 sections 3.2, 5.4, 5.9, 5.12, 5.13; SACN 2015 S.21–S.22 and 2.32–2.33; Regulation 1169/2011 Annex I point 7 and Annex XIV (both the as-adopted and consolidated texts give the same factors). EU energy checked by hand for lentils (102.7 kcal) | Archived copies; new ones downloaded from gov.uk and EUR-Lex, checksums recorded in `sources/archive.json` | 2026-11-18 |
| Beta blended source in the planner (`data/foods/foods-blend.json`) | Tests: the file is current; every value equals the blend's value for the chosen definition; USDA-only values equal foods.json; switching source and standard changes only blended foods and restores USDA exactly; missing stays missing. Checked in Chrome: lentils 92 kcal (UK factors) under UK, 116 (Atwater) under US, 116 on USDA; suggestions run; the details read on a phone-width screen | Generated from `pipeline/blend/output/blended-cofid.json` | 2026-11-18 |
| Default preset, day range, sources in the food list | Tests: default is wider and old links mean common; day bounds add each food's range, leave out foods with no value and show nothing where no food has a range. Checked in Chrome at phone width: 530 foods on by default; a suggestion run on the wider list took about 2 s; ranges and the "reaches the target at the high end" notes show; "sources" opens and closes under a blended food without ticking it | Generated from the pack and the tests | 2026-11-18 |
| Raw-food rules for the default lists (`pipeline/wider_selection.json` rawRules, `foods_catalogue.json`) | Rebuilt from the archived USDA file with `build_foods.py --sr-zip`; compared with the previous build: no nutrient value of any food changed, only which foods are in the presets (43 left the preset, 8 entered as cooked fallbacks); read the full list of what remains raw. The six re-matched foods were re-reviewed against the evidence (composition agrees on 4 to 5 nutrients) | USDA SR Legacy (archived), CoFID 2021 (archived) | 2026-11-18 |

## Food tables BLS, Ciqual, Frida, Fineli, KFCDb, MEXT, CNF and AFCD (checked 20 Nov 2026)

Each converter (`pipeline/tables/<table>.py`) was read against the table's archived documentation (checksums
verified by `fetch.py`), and the values of 30 or more foods per table, picked at random (fixed seeds), were read
from the archived file independently of the converter and compared with `foods-<table>*.json`. No value differed
in any table: BLS 1,570 values (33 foods), Ciqual 1,184 (32), Frida 1,500 (30), Fineli 1,080 (30), KFCDb 1,440
(30), MEXT 1,380 (30), CNF 1,440 (30), AFCD 1,488 (31, including 377 zeros). Units were checked against each
file's unit row or component list. Tests: `pipeline/blend/test_table_checks.py` and `web/foods.test.ts`.

| Table | Checked against | Found and changed |
|---|---|---|
| AFCD Release 3 | About Release 3 (PDF, page 3: results below the limit of reporting are reported as zero); Nutrient details (core nutrients have no blanks); Food Details "Sampling Details" | 16,820 zeros in the mapped nutrients. 5,475 that the sampling details name as "imputed zero" are now 0 with the label "z"; the other 11,345 are NA with the label "lor" (they may be below the limit of reporting). The 100% coverage of core nutrients is by design (AUSNUT), not missing values written as zero; FSANZ fills gaps by borrowing, imputing or imputed zeros, all labelled by the food's derivation |
| BLS 4.0 | Documentation 4.2-4.4 (data origins, "-", TR, <LOQ/<LOD); components file (codes, units, formulas); **errata, August 2026** (`bls4_Erratum_BLS_4_0_DE.pdf`), whose values apply until BLS 4.1 | Errata applied (`pipeline/tables/bls_erratum.json`, code lists read from annexes 7.1-7.7, each with the stated count): skimmed milk retinol 414 → 2.4 µg and vitamin A 415 → 3.1 µg; low-fat milk iodine 2.8 → 9.5 µg, UHT 8.3 → 11.6 µg (two foods); sweet almond calcium 84.9 → 254 mg, blanched 236 mg; recipes using them (6, 19, 132) have that value NA; raw anchovy fat (no corrected value yet) and its energy and fatty acids NA, with the 16 entries made from it; energy of the 411 foods with oligosaccharides = published − 2 × OLSAC (the set equals every food with OLSAC > 0); 1,921 zero amino acids in foods with protein NA (errata section 5: false zeros, all amino acids under review). "Logical zero" (5,382 zeros) now labelled; 337 "<LOQ" and 141 "<LOD or <LOQ" labelled (they were already NA). The 6 zinc values of errata Table 4 labelled below a limit; the 53 missing zinc values were already NA |
| Ciqual 2025 | Documentation (French, 3.2.2-3.3.11, read from page images); const file | Vitamin A is retinol + β-carotene/12 (IOM 2001), i.e. retinol activity equivalents, not retinol equivalents: definition and blend group corrected (1,369 foods' values agree with that formula). B9 is given either as total folate (56700, 1,433 foods) or as DFE (56702, 908 foods), never both: the DFE values are now read, labelled "dfe" and blended as DFE. Carbohydrate may be by difference, sum or total minus fibre (was described as "not by difference"); energy uses N × 6.25 and counts unknown polyols and organic acids as 0 |
| Frida 5.5 | Documentation 4.3-4.5, 5.1-5.3, 6.1-6.11; Parameter and Source sheets | Carbohydrate (172) is total carbohydrate by difference minus fibre, not available carbohydrate by weight: definition and blend group corrected. Source 1655 ("natural zero value, not analysed", 3,059 values) now labelled. Vitamin A (β-carotene/6), vitamin D (D2 + D3 + 2.5 × 25-OH), folate (total), niacin equivalents confirmed and recorded. Frida's 0 means zero or insignificant traces |
| Fineli release 20 | Package descript.txt, component and method-type lists, nutrient factors list | Units and codes match. Not settled by the archived documents, and now said so: how "fibre, total" (FIBC, used) differs from "fibre, total dietary" (FIBT; they differ for 2,295 of 4,124 foods), which forms vitamin D counts, how CHOAVL is derived |
| KFCDb 9.3 | Column headings and unit row (no documentation archived) | Units match (fatty and amino acids in mg, per 100 g food; saturated fat never exceeds fat). Definitions rest on the headings only |
| MEXT 8th ed. (2023 supplement) | Documentation chapter 1 (symbols; component identifiers; vitamins) | "0" = below 1/10 of the smallest amount shown (3/10 for iodine and selenium) or not detected: kept as 0. "(0)" = assumed none, not measured: now labelled "z". Two values with a dagger (reduced starch syrup) and three "*" iodine cells are NA |
| CNF 2026 | User guide (missing values, assumed zero, energy, vitamin A, vitamin D, folate); nutrient names and units | Definitions confirmed. 82 values in the file are coded "assumed zero" but given as an amount; the 48 among the planner's nutrients are now NA (label "zx") |

## Blended table (checked 20 Nov 2026, after commit c5d2a95)

All 438 blended foods: every UK blended value lies within the values of its source records, and plant foods carry
no vitamin B12, retinol, EPA or DHA. About 120 familiar foods were read against their per-table values, with no errors.
Both open points were then resolved by the owner and rechecked: KFCDb vitamin D zeros in animal foods are missing
(butter, milk and powders now show other tables' non-zero values), and blended energy is worked out from the blended
parts where it stays close to a table's published energy (familiar foods compared before and after; 33 foods keep
the published value). Record: `pipeline/blend/reviews/2026-11-20-spot-check.md`.

## Behaviour in other browser engines

Run on 2026-11-23 with Playwright 1.65.1's Firefox and WebKit (the engine Safari uses, with iPhone 13 emulation)
against the production build: every page of the tool loads with no script errors and no sideways scrolling at desktop
and phone sizes, and with the default settings "Find combinations" finishes in about 4 seconds and shows results, in
both engines. These are engine builds, not the Safari and Firefox apps or real phones.

## Recipes (checked 27-28 Nov 2026)
First ten breakfast recipes (`pipeline/recipes/source/`). Each ingredient is a Blended-table food that exists, with its
amount in the state the food's name describes (checked by `build_recipes.py` and its tests). Per-serving values are
the page's own food values added up; porridge with banana (UK values, per serving) was worked out by hand and agrees
with the page: 349.97 kcal, 13.42 g protein, 6.67 g fat, 56.01 g carbohydrate, 6.10 g fibre
(`web/recipes.test.ts`). Every ingredient of every recipe has a value for energy, protein, fat, carbohydrate and fibre
in the Blended table. Not checked: the recipes' methods against cooking practice beyond being simple, and the
nutrient values of cooked dishes against analysed values.

"Recipes only" search (28 Nov 2026): a recipe offered as a food has servings in halves up to three, and its values per 100 g
equal the serving's hand-worked values (porridge with banana, 358 g: 349.9734 kcal, 13.41878 g protein) over its weight
(`web/recipes.test.ts`). A nutrient an ingredient lacks is left out of the recipe food, not zero. The model row (at
least one recipe serving) is checked on the model text, and a real HiGHS solve shows a plan includes a recipe only when
asked (`web/solver.test.ts`). Expanding a recipe back to ingredients adds up a food that appears twice (tested). The
"eaten as it is" rule is tested on example names and on the Blended table (it keeps over 300 of 439 foods). Run in a
browser on the built site: with the box ticked, one option was found, four recipes that meet every target, with no page
errors. Not checked: how the search behaves with lunches and dinners, which are not written yet; the "eaten as it is"
list by the owner (to review); the recipes' ingredient states against cooked entries (ingredients are not yet rewritten
to cooked entries).

Recipes, second ten (28 Nov 2026): lentil and vegetable stew, cod with peas and potatoes, chicken with rice and green
beans, chicken pasta, white bean and spinach stew, lentil dal with rice, egg rice bowl, barley and vegetable stew,
mozzarella and tomato salad, couscous with vegetables and feta. Each ingredient is a Blended-table food that exists, with
cooked entries used wherever the table has one (checked by `build_recipes.py`); every recipe has a value for energy,
protein, fat, carbohydrate and fibre; per serving they come to 390 to 710 kcal and 9 to 47 g protein, which is
plausible for the dishes. Not checked: the values against analysed dishes, and the recipes' methods beyond being simple
(chicken and fish steps say to cook until no pink remains / until opaque). No recipe uses oily fish yet: a recipe
with an ingredient that has a daily cap of its own is not offered to the search (see the methods page).

Blended table with other tables (28 Nov 2026): `mergeTables` tested on the real files (`web/foods.test.ts`): ids unique
and valid for the page address, every Blended food kept, no added food is a Blended food's record, USDA tofu added with
USDA's own values, shared names carry the table. Counts: Blended 439; with USDA 2,480 (2,041 added of 2,244); with
CoFID 1,380; with USDA and CoFID 3,421. Browser run with `srcx=usda.cofid`: three options in about 5 s (recipes only:
about 15 s), the day's single-table foods listed with table, code and name, value labels read in each food's own table's
words, no page errors. Not checked: values under mixed definitions (to be settled before any default change).

Default food data (28 Nov 2026): published values compared for the foods the Blended table matched across tables
(CoFID/USDA 53 foods, BLS/USDA 90, BLS/CoFID 50). Median ratios: energy 0.90 to 1.12, carbohydrate 0.96 to 1.02,
fibre 0.87 to 1.17, folate 1.00, vitamin A 1.32 to 1.73; values differ by more than 10% for about half to most foods in
each nutrient except fat. Browser run of the built site, earlier default of Blended + USDA + the standard's table: UK (Blended + USDA + CoFID) about 4 s, US
(Blended + USDA) 4 s, EU (Blended + USDA + BLS) 12 s, `srcx=none` 3 s, recipes box 14 s; three options each, the
single-table section shown where used, no page errors. Not checked: the default's longer food list in the UI (about
800 more "common" foods are on; trimming is planned).

28 Nov 16:23: default narrowed to Blended + the standard's table only (UK CoFID, EU BLS, US USDA); timings below to be re-measured in chunk 3.

29 Nov: browser checks (400 px wide, UK, default foods): three options in 2 to 6 s with an elapsed-seconds counter; × removed option 2 from the list and the comparison; after changing "different foods", earlier options were marked and a new one added; unticking an option removed it from the grid and table; no page errors. All foods switched on (8,258 foods, four added tables, 12 different foods): 7 to 12 s, no timeout at 10 s. Time-limit question checked with a temporary 1 s / 2 s limit: question shown, "Search longer" ran and added the option; limit restored to 10/30/90 s before committing.
