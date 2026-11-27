"""Build data/recipes/recipes.json from the recipe files in pipeline/recipes/source/.

Each recipe lists its ingredients as Blended-table foods with an amount in grams and the state that amount is in
(raw, dry, cooked or as sold). The build checks every food exists, the state matches the food's own name, amounts
and servings are positive, and works out the diet. A recipe's nutrients are NOT stored: the page adds up its
ingredients' values from the Blended table, under the person's chosen standard, so they always match the Planner's own.

Run: python3 -I tools/nutrient-planner/pipeline/recipes/build_recipes.py
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
TOOL = HERE.parents[1]
FOODS = TOOL / "data/foods/foods-blend.json"
OUT = TOOL / "data/recipes/recipes.json"

STATES = ("raw", "dry", "cooked", "as sold")
MEALS = ("breakfast", "lunch", "dinner")
DIET_RANK = {"meat": 0, "vegetarian": 1, "vegan": 2}   # the most restrictive ingredient decides the recipe's diet
COOKED_WORDS = re.compile(r"\b(cooked|boiled|roasted|steamed|baked|grilled|fried|stewed|toasted)\b", re.I)
RAW_WORDS = re.compile(r"\b(raw|uncooked|dry|dried|unprepared)\b", re.I)


class RecipeError(ValueError):
    pass


def check_state(food: dict, state: str, where: str):
    """A food's own name says whether it is cooked or raw; the recipe's state must agree with it."""
    text = f"{food['name']} {food.get('label') or ''}"
    cooked, raw = bool(COOKED_WORDS.search(text)), bool(RAW_WORDS.search(text))
    if state in ("raw", "dry") and cooked and not raw:
        raise RecipeError(f"{where}: '{food['name']}' is a cooked food but the recipe says {state}")
    if state == "cooked" and raw and not cooked:
        raise RecipeError(f"{where}: '{food['name']}' is a raw food but the recipe says cooked")


def load_foods() -> dict:
    return {f["id"]: f for f in json.loads(FOODS.read_text(encoding="utf-8"))["foods"]}


def build_one(src: dict, foods: dict) -> dict:
    rid = src.get("id", "?")
    for key in ("id", "title", "meal", "servings", "source", "ingredients", "steps"):
        if key not in src:
            raise RecipeError(f"{rid}: missing '{key}'")
    if src["meal"] not in MEALS:
        raise RecipeError(f"{rid}: meal must be one of {MEALS}")
    if not isinstance(src["servings"], (int, float)) or src["servings"] <= 0:
        raise RecipeError(f"{rid}: servings must be positive")
    if not src["ingredients"] or not src["steps"]:
        raise RecipeError(f"{rid}: needs ingredients and steps")
    seen, ingredients, diet = set(), [], 2
    for n, ing in enumerate(src["ingredients"], 1):
        where = f"{rid} ingredient {n}"
        food = foods.get(ing.get("food"))
        if food is None:
            raise RecipeError(f"{where}: unknown food '{ing.get('food')}'")
        if ing["food"] in seen:
            raise RecipeError(f"{where}: '{food['name']}' is listed twice")
        seen.add(ing["food"])
        if not isinstance(ing.get("grams"), (int, float)) or ing["grams"] <= 0:
            raise RecipeError(f"{where}: grams must be positive")
        if ing.get("state") not in STATES:
            raise RecipeError(f"{where}: state must be one of {STATES}")
        check_state(food, ing["state"], where)
        diet = min(diet, DIET_RANK[food["diet"]])
        ingredients.append({"food": ing["food"], "name": food["name"], "grams": ing["grams"], "state": ing["state"]})
    return {
        "id": rid, "title": src["title"], "meal": src["meal"], "servings": src["servings"],
        "diet": {v: k for k, v in DIET_RANK.items()}[diet],
        "source": src["source"], "ingredients": ingredients, "steps": src["steps"],
    }


def build(source_dir: Path = HERE / "source", foods: dict | None = None) -> dict:
    foods = foods or load_foods()
    recipes = [build_one(json.loads(p.read_text(encoding="utf-8")), foods) for p in sorted(source_dir.glob("*.json"))]
    ids = [r["id"] for r in recipes]
    if len(set(ids)) != len(ids):
        raise RecipeError("two recipes share an id")
    return {"table": "blend", "recipes": recipes}


def main():
    try:
        data = build()
    except RecipeError as e:
        sys.exit(f"recipe error: {e}")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"recipes: {len(data['recipes'])}")


if __name__ == "__main__":
    main()
