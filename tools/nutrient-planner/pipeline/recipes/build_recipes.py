"""Build data/recipes/recipes.json from the recipe files in pipeline/recipes/source/.

Each recipe lists its ingredients with an amount in grams and the state that amount is in (raw, dry, cooked or as
sold). An ingredient names a food in any of the planner's tables ("food"), with the same food in other tables as
alternatives ("alt"), in order of preference. Food keys: a Blended food's id ("blend:lentils"), "usda:<FDC id>", or
"<table>:<the table's own code>" ("cofid:13-661", "bls:c131000"). The build adds a Blended food's member records as
further alternatives, so a recipe written with Blended foods also works when another table is in use. The page uses
the first alternative that is among its loaded foods; a recipe is offered only when every ingredient has one.

The build checks every food exists, each alternative's state matches its own name, amounts and servings are positive,
and works out the diet (the most restrictive over every alternative). A recipe's nutrients are NOT stored: the page
adds up its ingredients' values from the table in use, under the person's chosen standard, so they match the Planner's.

Run: python3 -I tools/nutrient-planner/pipeline/recipes/build_recipes.py
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
TOOL = HERE.parents[1]
FOODS = TOOL / "data/foods"
OUT = TOOL / "data/recipes/recipes.json"

STATES = ("raw", "dry", "cooked", "as sold")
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


def key_of(f: dict, table: str) -> str:
    """The key a recipe uses for a food: the Blended id, the USDA FDC id, or the table's own code (lower case)."""
    if table == "blend":
        return f["id"].lower()
    if table == "usda":
        return f"usda:{f['fdcId']}" if f.get("fdcId") else ""
    src = f.get("src") or {}
    return f"{src.get('table', table)}:{src['code']}".lower() if src.get("code") else ""


def load_foods(folder: Path = FOODS) -> dict:
    """Every food the Planner's food lists hold (not the Food Finder's extra foods), by recipe key."""
    tables = json.loads((folder / "tables.json").read_text(encoding="utf-8"))
    tables = tables if isinstance(tables, list) else tables["tables"]
    out = {}
    for t in tables:
        path = folder / ("foods.json" if t["id"] == "usda" else f"foods-{t['id']}.json")
        if not path.exists():
            continue
        for f in json.loads(path.read_text(encoding="utf-8"))["foods"]:
            k = key_of(f, t["id"])
            if k:
                out[k] = {**f, "table": t["id"]}
    return out


def build_one(src: dict, foods: dict) -> dict:
    rid = src.get("id", "?")
    for key in ("id", "title", "servings", "source", "ingredients", "steps"):
        if key not in src:
            raise RecipeError(f"{rid}: missing '{key}'")
    if not isinstance(src["servings"], (int, float)) or src["servings"] <= 0:
        raise RecipeError(f"{rid}: servings must be positive")
    if not src["ingredients"] or not src["steps"]:
        raise RecipeError(f"{rid}: needs ingredients and steps")
    seen, ingredients, diet = set(), [], 2
    for n, ing in enumerate(src["ingredients"], 1):
        where = f"{rid} ingredient {n}"
        keys = [str(k).lower() for k in [ing.get("food"), *ing.get("alt", [])]]
        for k in keys:
            if k not in foods:
                raise RecipeError(f"{where}: unknown food '{k}'")
        food = foods[keys[0]]
        if keys[0] in seen:
            raise RecipeError(f"{where}: '{food['name']}' is listed twice")
        seen.add(keys[0])
        if not isinstance(ing.get("grams"), (int, float)) or ing["grams"] <= 0:
            raise RecipeError(f"{where}: grams must be positive")
        if ing.get("state") not in STATES:
            raise RecipeError(f"{where}: state must be one of {STATES}")
        # A Blended food's member records, where the Planner lists them, are further alternatives.
        for k in list(keys):
            for m in (foods[k].get("src") or {}).get("members", []) if foods[k]["table"] == "blend" else []:
                if m.lower() in foods and m.lower() not in keys:
                    keys.append(m.lower())
        for k in keys:
            check_state(foods[k], ing["state"], f"{where} ({k})")
            diet = min(diet, DIET_RANK[foods[k]["diet"]])
        ingredients.append({"food": keys[0], "alt": keys[1:], "name": food["name"], "grams": ing["grams"], "state": ing["state"]})
    return {
        "id": rid, "title": src["title"], "servings": src["servings"],
        "diet": {v: k for k, v in DIET_RANK.items()}[diet],
        "source": src["source"], "ingredients": ingredients, "steps": src["steps"],
    }


def build(source_dir: Path = HERE / "source", foods: dict | None = None) -> dict:
    foods = foods or load_foods()
    recipes = [build_one(json.loads(p.read_text(encoding="utf-8")), foods) for p in sorted(source_dir.glob("*.json"))]
    ids = [r["id"] for r in recipes]
    if len(set(ids)) != len(ids):
        raise RecipeError("two recipes share an id")
    return {"recipes": recipes}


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
