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
BLEND_VALUES = json.loads((br.TOOL / "data/foods/foods-blend-values.json").read_text(encoding="utf-8"))
KEYS = BLEND_VALUES["keys"]
HEADLINE = ("energy", "protein", "fat", "carbohydrate", "fibre")


def one(**changes):
    src = copy.deepcopy(SOURCES["porridge-banana"])
    src.update(changes)
    return src


class Build(unittest.TestCase):
    def test_every_recipe_builds_and_the_file_is_current(self):
        built = br.build()
        self.assertEqual([r["id"] for r in built["recipes"]], sorted(SOURCES))
        on_disk = json.loads(br.OUT.read_text(encoding="utf-8"))
        self.assertEqual(on_disk, built, "data/recipes/recipes.json is out of date: run build_recipes.py")

    def test_file_names_match_ids_and_meals_are_known(self):
        for name, src in SOURCES.items():
            self.assertEqual(src["id"], name)
            self.assertIn(src["meal"], br.MEALS)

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
            expected = "meat" if "meat" in diets else "vegetarian" if "vegetarian" in diets else "vegan"
            self.assertEqual(r["diet"], expected, r["id"])
        self.assertEqual(built["porridge-banana"]["diet"], "vegetarian")     # milk
        self.assertEqual(built["baked-beans-on-toast"]["diet"], "vegan")
        self.assertEqual(built["oats-peanut-butter-banana-vegan"]["diet"], "vegan")


class Nutrients(unittest.TestCase):
    def test_every_ingredient_has_the_headline_values_so_none_is_NA(self):
        std = BLEND_VALUES["foods"]
        for r in br.build()["recipes"]:
            for ing in r["ingredients"]:
                food = FOODS[ing["food"]]
                for k in HEADLINE:
                    self.assertIsNotNone(food["v"][KEYS.index(k)], f"{r['id']}: {food['name']} has no {k}")

    def test_hand_calculation_of_one_recipe(self):
        """Porridge with banana, worked out by hand from the Blended table's UK values (per 100 g)."""
        r = {x["id"]: x for x in br.build()["recipes"]}["porridge-banana"]
        i = KEYS.index("energy")
        total = sum(FOODS[g["food"]]["v"][i] * g["grams"] / 100 for g in r["ingredients"])
        oats, milk, banana = (FOODS[f"blend:{k}"]["v"][i] for k in ("frida-59", "milk", "banana"))
        self.assertAlmostEqual(total, oats * 0.40 + milk * 2.00 + banana * 1.00, places=6)


if __name__ == "__main__":
    unittest.main()
