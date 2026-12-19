"""Checks of the recipe files and their build.

Run: python3 -I -m unittest discover -s tools/nutrient-planner/pipeline/recipes
"""
from __future__ import annotations

import copy
import json
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import build_recipes as br  # noqa: E402

FOODS = br.load_foods()
SOURCES = {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted((HERE / "source").glob("*.json"))}
FIXTURE = json.loads((HERE / "test_fixture.json").read_text(encoding="utf-8"))   # porridge with banana; not shipped
BLEND_VALUES = json.loads((br.TOOL / "data/foods/foods-blend-values.json").read_text(encoding="utf-8"))
KEYS = BLEND_VALUES["keys"]
HEADLINE = ("energy", "protein", "fat", "carbohydrate", "fibre")


def one(**changes):
    src = copy.deepcopy(FIXTURE)
    src.update(changes)
    return src


class Build(unittest.TestCase):
    def test_every_recipe_builds_and_the_file_is_current(self):
        built = br.build()
        self.assertEqual([r["id"] for r in built["recipes"]], sorted(SOURCES))
        on_disk = json.loads(br.OUT.read_text(encoding="utf-8"))
        self.assertEqual(on_disk, built, "data/recipes/recipes.json is out of date: run build_recipes.py")
        ing = json.loads(br.OUT_INGREDIENTS.read_text(encoding="utf-8"))
        self.assertEqual(ing, br.ingredient_foods(built["recipes"]), "data/recipes/ingredients.json is out of date: run build_recipes.py")

    def test_each_ingredient_has_its_own_single_table_food(self):
        ing = br.ingredient_foods(br.build()["recipes"])
        ids = {f["id"] for t in ing["tables"].values() for f in t["foods"]}
        for r in br.build()["recipes"]:
            for i in r["ingredients"]:
                first = next(k for k in [i["food"], *i["alt"]] if not k.startswith("blend:"))
                self.assertIn(first, ids, f"{r['id']}: {i['name']}")

    def test_file_names_match_ids(self):
        for name, src in SOURCES.items():
            self.assertEqual(src["id"], name)

    def test_bad_recipes_are_refused(self):
        bad_food = one(ingredients=[{"food": "blend:nope", "grams": 10, "state": "raw"}])
        no_grams = one(ingredients=[{"food": "blend:banana", "grams": 0, "state": "raw"}])
        no_state = one(ingredients=[{"food": "blend:banana", "grams": 10, "state": "boiled"}])
        twice = one(ingredients=[{"food": "blend:banana", "grams": 10, "state": "raw"}] * 2)
        no_servings = one(servings=0)
        no_steps = one(steps=[])
        for src in (bad_food, no_grams, no_state, twice, no_servings, no_steps):
            with self.assertRaises(br.RecipeError):
                br.build_one(src, FOODS)

    def test_the_amount_must_be_in_the_state_the_food_is_in(self):
        cooked_as_raw = one(ingredients=[{"food": "blend:u168463", "grams": 80, "state": "raw"}])   # spinach, boiled
        raw_as_cooked = one(ingredients=[{"food": "blend:u171711", "grams": 60, "state": "cooked"}])  # blueberries, raw
        for src in (cooked_as_raw, raw_as_cooked):
            with self.assertRaises(br.RecipeError):
                br.build_one(src, FOODS)
        ok = one(ingredients=[{"food": "blend:u168463", "grams": 80, "state": "cooked"}])
        self.assertEqual(br.build_one(ok, FOODS)["ingredients"][0]["state"], "cooked")


class Diet(unittest.TestCase):
    def test_the_most_restrictive_ingredient_decides(self):
        built = {r["id"]: r for r in br.build()["recipes"]}
        for r in built.values():
            diets = {FOODS[i["food"]]["diet"] for i in r["ingredients"]}
            diets |= {n["diet"] for n in SOURCES[r["id"]].get("notCounted", []) if "diet" in n}   # uncounted ingredients count too
            expected = "meat" if "meat" in diets else "vegetarian" if "vegetarian" in diets else "vegan"
            self.assertEqual(r["diet"], expected, r["id"])
        self.assertEqual(br.build_one(FIXTURE, FOODS)["diet"], "vegetarian")     # milk
        self.assertEqual(built["nhs-beans-on-toast"]["diet"], "vegan")

    def test_an_uncounted_animal_food_must_say_its_diet_and_lowers_the_recipes(self):
        vegan = one(ingredients=[{"food": "blend:banana", "grams": 100, "state": "raw"}])
        self.assertEqual(br.build_one(vegan, FOODS)["diet"], "vegan")
        with self.assertRaisesRegex(br.RecipeError, "needs a 'diet'"):
            br.build_one(one(**vegan, notCounted=[{"text": "4 tablespoons yoghurt", "why": "no published weight"}]), FOODS)
        built = br.build_one(one(**vegan, notCounted=[{"text": "4 tablespoons yoghurt", "why": "no published weight", "diet": "vegetarian"}]), FOODS)
        self.assertEqual(built["diet"], "vegetarian")
        self.assertNotIn("diet", built["notCounted"][0])
        optional = one(**vegan, notCounted=[{"text": "feta cheese (optional)", "why": "optional in the recipe"}])
        self.assertEqual(br.build_one(optional, FOODS)["diet"], "vegan")


class Nutrients(unittest.TestCase):
    def test_every_ingredient_has_the_headline_values_so_none_is_NA(self):
        std = BLEND_VALUES["foods"]
        for r in br.build()["recipes"]:
            if r["source"]["kind"] == "published":
                continue   # a published recipe is followed as published; a value a table lacks shows as NA
            for ing in r["ingredients"]:
                food = FOODS[ing["food"]]
                for k in HEADLINE:
                    self.assertIsNotNone(food["v"][KEYS.index(k)], f"{r['id']}: {food['name']} has no {k}")

    def test_hand_calculation_of_one_recipe(self):
        """Porridge with banana, worked out by hand from the Blended table's UK values (per 100 g)."""
        r = br.build_one(FIXTURE, FOODS)
        i = KEYS.index("energy")
        total = sum(FOODS[g["food"]]["v"][i] * g["grams"] / 100 for g in r["ingredients"])
        oats, milk, banana = (FOODS[f"blend:{k}"]["v"][i] for k in ("frida-59", "milk", "banana"))
        self.assertAlmostEqual(total, oats * 0.40 + milk * 2.00 + banana * 1.18, places=6)


if __name__ == "__main__":
    unittest.main()


class Safety(unittest.TestCase):
    RULES = br.load_safety()
    REFS = {s["id"] for s in json.loads((br.TOOL / "references.json").read_text(encoding="utf-8"))["sources"]}

    def test_every_rule_cites_a_listed_reference_and_quotes_it(self):
        for r in self.RULES["rules"]:
            self.assertIn(r["ref"], self.REFS, r["id"])
            self.assertTrue(r["quote"].strip() and r["text"].strip(), r["id"])

    def test_every_built_safety_step_comes_from_the_rules(self):
        by_id = {r["id"]: r for r in self.RULES["rules"]}
        for rec in br.build()["recipes"]:
            for s in rec["safety"]:
                self.assertEqual(s, {"id": s["id"], "text": by_id[s["id"]]["text"], "ref": by_id[s["id"]]["ref"]})

    def test_chicken_and_rice_get_their_rules(self):
        built = {r["id"]: [s["id"] for s in r["safety"]] for r in br.build()["recipes"]}
        self.assertIn("poultry-pork", built["nhs-chicken-pasta-peas"])
        rice = br.build_one(one(ingredients=[{"food": "blend:ciqual-9104", "grams": 150, "state": "cooked"}]), FOODS)
        self.assertIn("rice", [s["id"] for s in rice["safety"]])
        self.assertIn("cook-through", built["nhs-tuna-potato-salad"])
        self.assertIn("cook-through", built["nhs-super-scrambled-eggs"])

    def test_raw_animal_foods_are_refused(self):
        self.assertIn("raw-animal", br.kinds_of({"name": "Egg, whole, raw", "group": "Egg, whole", "cat": "dairy"}, "raw"))
        self.assertIn("raw-animal", br.kinds_of({"name": "Chicken, breast, raw", "cat": "meat"}, "as sold"))
        self.assertNotIn("raw-animal", br.kinds_of({"name": "Chicken breast (roasted)", "cat": "meat"}, "cooked"))
        with self.assertRaisesRegex(br.RecipeError, "raw meat, fish or egg"):
            br.safety_steps({"raw-animal", "egg"}, self.RULES, "x")

    def test_dried_pulses_are_refused(self):
        self.assertIn("dry-pulses", br.kinds_of({"name": "Kidney beans, dried", "cat": "pulses"}, "dry"))
        with self.assertRaisesRegex(br.RecipeError, "dried pulses"):
            br.safety_steps({"dry-pulses"}, self.RULES, "x")

    def test_a_kind_no_rule_covers_fails(self):
        kinds = {k for r in self.RULES["rules"] for k in r["when"]} | set(self.RULES["refused"])
        self.assertTrue({"meat", "poultry-pork", "mince", "fish", "egg", "rice", "cooked"} <= kinds)


class Published(unittest.TestCase):
    PUB = {k: v for k, v in SOURCES.items() if v["source"]["kind"] == "published"}

    def test_each_cites_a_reference_and_links_it(self):
        refs = br.load_ref_ids()
        built = {r["id"]: r for r in br.build()["recipes"]}
        for rid, src in self.PUB.items():
            self.assertIn(src["source"]["ref"], refs)
            self.assertEqual(built[rid]["source"]["url"], refs[src["source"]["ref"]]["url"])

    def test_grams_follow_the_measures(self):
        for rid, src in self.PUB.items():
            for ing in src["ingredients"]:
                g = br.measure_grams(ing["measure"], rid)
                if g is not None:
                    self.assertAlmostEqual(round(g, 1), ing["grams"], places=1, msg=f"{rid}: {ing['measure']['text']}")

    def test_millilitres_use_nist_measures(self):
        self.assertAlmostEqual(br.measure_grams({"portion": "cup", "portionGrams": 245, "ml": 300}, "x"), 310.67, places=2)
        # a cup of the food in a named form is still a cup; other portions have no volume
        self.assertAlmostEqual(br.measure_grams({"portion": "cup, shredded", "portionGrams": 113, "ml": 190}, "x"), 190 / br.UNIT_ML["cup"] * 113, places=6)
        self.assertIsNone(br.portion_ml("cupcake"))
        self.assertIsNone(br.portion_ml("medium"))

    def test_a_drained_tin_is_its_weight_times_usdas_drained_share(self):
        tin = {"grams": 400, "drained": {"usda": 173800, "portion": "can drained", "grams": 253},
               "total": {"usda": 175206, "portion": "can (total can contents)", "grams": 448}}
        self.assertAlmostEqual(br.measure_grams({"text": "x", "tin": tin}, "x"), 400 * 253 / 448, places=6)
        with self.assertRaises(br.RecipeError):
            br.measure_grams({"tin": {**tin, "drained": {**tin["drained"], "grams": 500}}}, "x")
        with self.assertRaises(br.RecipeError):
            br.measure_grams({"tin": {"grams": 400}}, "x")
        self.assertAlmostEqual(br.measure_grams({"portion": "tbsp", "portionGrams": 14, "ml": 30}, "x"), 28.40, places=2)

    def test_a_tin_in_millilitres_is_weighed_with_usdas_cup_of_the_tinned_food(self):
        tin = {"ml": 540, "cup": {"usda": 175206, "portion": "cup", "grams": 240},
               "drained": {"usda": 173800, "portion": "can drained", "grams": 253},
               "total": {"usda": 175206, "portion": "can (total can contents)", "grams": 448}}
        net = 540 / br.UNIT_ML["cup"] * 240
        self.assertAlmostEqual(br.measure_grams({"text": "x", "tin": tin}, "x"), net * 253 / 448, places=6)
        for bad in ({**tin, "grams": 400}, {k: v for k, v in tin.items() if k != "cup"},
                    {**tin, "cup": {**tin["cup"], "portion": "can"}}):
            with self.assertRaises(br.RecipeError):
                br.measure_grams({"text": "x", "tin": bad}, "x")

    def test_a_wrong_amount_is_refused(self):
        src = copy.deepcopy(self.PUB["nhs-panjabi-dhal"])
        src["ingredients"][2]["grams"] = 100   # 1 large onion is 150 g
        with self.assertRaisesRegex(br.RecipeError, "don't match the measure"):
            br.build_one(src, FOODS)

    def test_published_recipes_may_hold_dried_pulses_but_others_may_not(self):
        rules = br.load_safety()
        self.assertEqual(br.safety_steps({"dry-pulses"}, rules, "x", published=True), [])
        with self.assertRaises(br.RecipeError):
            br.safety_steps({"dry-pulses"}, rules, "x", published=False)
