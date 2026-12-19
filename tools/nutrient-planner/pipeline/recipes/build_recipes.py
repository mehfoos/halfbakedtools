"""Build data/recipes/recipes.json from the recipe files in pipeline/recipes/source/.

Each recipe lists its ingredients with an amount in grams and the state that amount is in (raw, dry, cooked or as
sold). An ingredient names a food in any of the planner's tables ("food"), with the same food in other tables as
alternatives ("alt"), in order of preference. Food keys: a Blended food's id ("blend:lentils"), "usda:<FDC id>", or
"<table>:<the table's own code>" ("cofid:13-661", "bls:c131000"). The build adds a Blended food's member records as
further alternatives, so a recipe written with Blended foods also works when another table is in use. The page uses
the first alternative that is among its loaded foods; a recipe is offered only when every ingredient has one.

The build checks every food exists, each alternative's state matches its own name, amounts and servings are positive,
works out the diet (the most restrictive over every alternative), and adds the cited food-safety steps from
safety.json that match the kinds of food in the recipe (refusing a recipe with a kind no cited rule covers). A recipe's nutrients are NOT stored: the page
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
# Each recipe ingredient's own food, for a page whose loaded tables have none of its alternatives (see ingredient_foods).
OUT_INGREDIENTS = TOOL / "data/recipes/ingredients.json"
SAFETY = HERE / "safety.json"
REFS = TOOL / "references.json"
# Household measures in millilitres (NIST Handbook 44, 2026, Appendix C: 1 fl oz = 29.573 53 mL, p. C-16;
# 1 cup = 8 fl oz, 1 tablespoon = 1/2 fl oz = 3 teaspoons, p. C-26), to turn a recipe's millilitres into a number of
# USDA portions (whose gram weights come from SR Legacy food_portion.csv).
FL_OZ_ML = 29.57353
UNIT_ML = {"fl oz": FL_OZ_ML, "cup": 8 * FL_OZ_ML, "cup (8 fl oz)": 8 * FL_OZ_ML, "tbsp": FL_OZ_ML / 2,
           "tablespoon": FL_OZ_ML / 2, "tsp": FL_OZ_ML / 6}

# Amounts a published recipe gives without a size (owner, 10 Dec 2026), each from a cited source (references.json):
# a handful of chopped vegetables is 40 g, the low end of Luxembourg's "2 handfuls of ... chopped vegetables" = 80-100 g
# (European Commission, Knowledge4Policy table of fruit and vegetable guidelines); a tin with no size is 400 g, the
# British Nutrition Foundation's "half a standard can (200g)" of baked beans, taken for any tin (stated on the recipe).
RULE_GRAMS = {"handful": 40, "tin": 400}
RULE_REFS = {"handful": "ec-k4p-fbdg-fv", "tin": "bnf-find-your-balance"}

STATES = ("raw", "dry", "cooked", "as sold")
DIET_RANK = {"meat": 0, "vegetarian": 1, "vegan": 2}   # the most restrictive ingredient decides the recipe's diet
COOKED_WORDS = re.compile(r"\b(cooked|boiled|roasted|steamed|baked|grilled|fried|stewed|toasted)\b", re.I)
ANIMAL_WORDS = re.compile(r"\b(chicken|turkey|beef|lamb|pork|ham|bacon|sausages?|meat|mince|fish|anchov\w*|prawns?|crayfish|tuna|salmon|"
                          r"eggs?|milk|cheese|feta|parmesan|yog\w*|butter|cream|honey|gelatine?|worcestershire|stock|broth)\b", re.I)
RAW_WORDS = re.compile(r"\b(raw|uncooked|dry|dried|unprepared)\b", re.I)


class RecipeError(ValueError):
    pass


POULTRY_PORK = re.compile(r"\b(chicken|turkey|duck|goose|poultry|pork)\b", re.I)
MINCE = re.compile(r"\b(mince|minced|burgers?|ground)\b", re.I)


def kinds_of(food: dict, state: str, cooked_in_recipe: bool = False) -> set[str]:
    """The kinds of food, for the food-safety rules, that one ingredient is (from its category, group and name).
    cooked_in_recipe: weighed raw but cooked by the (published) recipe's method, so not eaten raw."""
    text, group = f"{food['name']} {food.get('group') or ''}", (food.get("group") or "").lower()
    kinds = {"cooked"} if state == "cooked" or cooked_in_recipe else set()
    if food.get("cat") == "meat":
        kinds.add("meat")
        if POULTRY_PORK.search(text):
            kinds.add("poultry-pork")
        if MINCE.search(text):
            kinds.add("mince")
    if food.get("cat") == "fish":
        kinds.add("fish")
    if group.startswith("egg"):
        kinds.add("egg")
    if group.startswith("rice") and state == "cooked":
        kinds.add("rice")
    animal = kinds & {"meat", "fish", "egg"}
    if animal and not cooked_in_recipe and (state == "raw" or (state == "as sold" and RAW_WORDS.search(text))):
        kinds.add("raw-animal")
    if food.get("cat") == "pulses" and state == "dry":
        kinds.add("dry-pulses")
    return kinds


def load_safety(path: Path = SAFETY) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def safety_steps(kinds: set[str], rules: dict, rid: str, published: bool = False) -> list[dict]:
    """The cited food-safety steps for a recipe holding these kinds of food; refuses kinds no rule covers.
    A published recipe may hold dried pulses: its own method (linked) says how to cook them."""
    refused = set(rules["refused"]) - ({"dry-pulses"} if published else set())
    for k in sorted(kinds & refused):
        raise RecipeError(f"{rid}: holds {rules['refused'][k]}")
    return [{"id": r["id"], "text": r["text"], "ref": r["ref"]} for r in rules["rules"] if kinds & set(r["when"])]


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
    """Every food in the tables, by recipe key: the Planner's food lists, then the Food Finder's other foods (marked
    "more": a recipe may name one, such as gravy granules, but a Blended food's members are only looked up among the
    Planner's foods)."""
    tables = json.loads((folder / "tables.json").read_text(encoding="utf-8"))
    tables = tables if isinstance(tables, list) else tables["tables"]
    out = {}
    for t in tables:
        for name, more in ((t["basic"], False), (t["more"], True)):
            path = folder / name
            if not path.exists():
                continue
            for f in json.loads(path.read_text(encoding="utf-8")).get("foods", []):
                k = key_of(f, t["id"])
                if k and k not in out:
                    out[k] = {**f, "table": t["id"], **({"more": True} if more else {})}
    return out


def table_files(folder: Path = FOODS) -> list[tuple[str, dict]]:
    """Each single table's foods (Planner and Food Finder files; not the Blended table), as (table id, the file's JSON)."""
    tables = json.loads((folder / "tables.json").read_text(encoding="utf-8"))
    tables = tables if isinstance(tables, list) else tables["tables"]
    out = []
    for t in tables:
        if t["id"] == "blend":
            continue
        files = [json.loads((folder / n).read_text(encoding="utf-8")) for n in (t["basic"], t["more"]) if (folder / n).exists()]
        if files:
            if any(f.get("keys") != files[0]["keys"] for f in files):
                raise RecipeError(f"{t['id']}: the Planner and Food Finder files have different value keys")
            out.append((t["id"], {**files[0], "foods": [f for d in files for f in d.get("foods", [])]}))
    return out


def ingredient_foods(recipes: list[dict], folder: Path = FOODS) -> dict:
    """The food each ingredient falls back on when none of its alternatives is among the page's loaded foods: the
    first single-table food in its list (food, then alt). So a recipe can be used whichever tables are picked, and
    the page needs only these few records, not every table. Records are copied from the table files as they are,
    each with its table's value keys, labels and definitions; the id becomes the recipe key ("usda:170000")."""
    wanted = {}
    for r in recipes:
        for i in r["ingredients"]:
            k = next((k for k in [i["food"], *i["alt"]] if not k.startswith("blend:")), None)
            if k is None:
                raise RecipeError(f"{r['id']}: '{i['name']}' has no single-table food to fall back on")
            wanted[k] = True
    out = {}
    for table, data in table_files(folder):
        foods = []
        for f in data["foods"]:
            k = key_of(f, table)
            if k in wanted and k not in {x["id"] for x in foods}:
                foods.append({**f, "id": k})
        if foods:
            out[table] = {"table": table, "keys": data["keys"], "labels": data.get("labels", {}),
                          "definitions": data.get("definitions", {}), "categories": data.get("categories", []),
                          "foods": sorted(foods, key=lambda f: f["id"])}
    missing = sorted(set(wanted) - {f["id"] for t in out.values() for f in t["foods"]})
    if missing:
        raise RecipeError(f"fallback foods not found: {missing}")
    return {"tables": out}


def portion_ml(portion: str) -> float | None:
    """Millilitres of a USDA portion: a plain unit, or a cup of the food in a named form ("cup, chopped", "cup flowerets")."""
    if portion in UNIT_ML:
        return UNIT_ML[portion]
    return UNIT_ML["cup"] if re.match(r"cup\b", portion) else None


def measure_grams(meas: dict, where: str) -> float | None:
    """Grams from a published household measure and its USDA portion weight, or None if given in grams.

    A drained tin given by its weight ("400g tinned chickpeas, drained") is that weight times the share of a tin's
    contents that USDA found left after draining the same food ("tin": its grams, and USDA's drained and total can
    weights with their FDC ids and portion names)."""
    if "rule" in meas:   # an amount without a size: the cited weight for it (RULE_GRAMS)
        if meas["rule"] not in RULE_GRAMS or not isinstance(meas.get("count"), (int, float)) or meas["count"] <= 0:
            raise RecipeError(f"{where}: 'rule' must be one of {sorted(RULE_GRAMS)}, with a positive count")
        return meas["count"] * RULE_GRAMS[meas["rule"]]
    if "tin" in meas:   # a tin of a stated weight, drained: that weight times USDA's drained share for the food
        tin = meas["tin"]
        if tin.get("unsized") and tin.get("grams") != RULE_GRAMS["tin"] * tin.get("count", 1):
            raise RecipeError(f"{where}: a tin with no size counts as {RULE_GRAMS['tin']} g each")
        if "ml" in tin:   # a tin sized in millilitres (owner, 19 Dec 2026): USDA's cup weight of the same tinned
            # food with its liquid gives the contents' grams ("cup": its FDC id, portion name and grams)
            cup = tin.get("cup") or {}
            if "grams" in tin or not (tin["ml"] > 0 and cup.get("grams", 0) > 0 and portion_ml(cup.get("portion", "")) == UNIT_ML["cup"]):
                raise RecipeError(f"{where}: a tin in millilitres needs ml and cup (a USDA cup portion with grams), not grams")
            tin = {**tin, "grams": tin["ml"] / UNIT_ML["cup"] * cup["grams"]}
        try:
            net, drained, total = tin["grams"], tin["drained"]["grams"], tin["total"]["grams"]
        except (KeyError, TypeError):
            raise RecipeError(f"{where}: 'tin' needs grams, drained.grams and total.grams") from None
        if not (net > 0 and 0 < drained < total):
            raise RecipeError(f"{where}: a tin's drained weight must be positive and below its total")
        return net * drained / total
    if "portionGrams" not in meas:
        return None
    ml = meas.get("ml")
    if meas.get("unit") is not None:   # e.g. 8 tablespoons, weighed with the food's USDA cup weight
        if meas["unit"] not in UNIT_ML or ml is not None:
            raise RecipeError(f"{where}: 'unit' must be one of {sorted(UNIT_ML)}, without 'ml'")
        ml = meas["count"] * UNIT_ML[meas["unit"]]
    if ml is not None:
        per = portion_ml(meas["portion"])
        if per is None:
            raise RecipeError(f"{where}: no millilitres known for the portion '{meas['portion']}'")
        return ml / per * meas["portionGrams"]
    if not isinstance(meas.get("count"), (int, float)) or meas["count"] <= 0:
        raise RecipeError(f"{where}: a portion needs a positive count")
    return meas["count"] * meas["portionGrams"]


def load_ref_ids(path: Path = REFS) -> dict[str, dict]:
    return {s["id"]: s for s in json.loads(path.read_text(encoding="utf-8"))["sources"]}


def build_one(src: dict, foods: dict, rules: dict | None = None, refs: dict | None = None) -> dict:
    rules = rules or load_safety()
    refs = refs if refs is not None else load_ref_ids()
    rid = src.get("id", "?")
    published = src.get("source", {}).get("kind") == "published"
    if published:
        if src["source"].get("ref") not in refs:
            raise RecipeError(f"{rid}: a published recipe needs 'ref', an id in references.json")
        if not src.get("ingredients") or any("measure" not in i for i in src["ingredients"]):
            raise RecipeError(f"{rid}: each ingredient of a published recipe needs its published 'measure'")
    for key in ("id", "title", "servings", "source", "ingredients", "steps"):
        if key not in src:
            raise RecipeError(f"{rid}: missing '{key}'")
    if not isinstance(src["servings"], (int, float)) or src["servings"] <= 0:
        raise RecipeError(f"{rid}: servings must be positive")
    if not src["ingredients"] or not src["steps"]:
        raise RecipeError(f"{rid}: needs ingredients and steps")
    seen, ingredients, diet, kinds = set(), [], 2, set()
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
        if "measure" in ing:
            g = measure_grams(ing["measure"], where)
            if g is not None and abs(round(g, 1) - ing["grams"]) > 0.05:
                raise RecipeError(f"{where}: grams {ing['grams']} don't match the measure ({round(g, 1)})")
        if ing.get("state") not in STATES:
            raise RecipeError(f"{where}: state must be one of {STATES}")
        # A Blended food's member records, where the Planner lists them, are further alternatives.
        for k in list(keys):
            for m in (foods[k].get("src") or {}).get("members", []) if foods[k]["table"] == "blend" else []:
                if m.lower() in foods and not foods[m.lower()].get("more") and m.lower() not in keys:
                    keys.append(m.lower())
        if ing.get("cookedInRecipe") and not published:
            raise RecipeError(f"{where}: 'cookedInRecipe' is only for published recipes, whose method cooks it")
        for k in keys:
            check_state(foods[k], ing["state"], f"{where} ({k})")
            diet = min(diet, DIET_RANK.get(foods[k]["diet"], 0))   # "unknown" (no diet given): as meat
            kinds |= kinds_of(foods[k], ing["state"], bool(ing.get("cookedInRecipe")))
        out = {"food": keys[0], "alt": keys[1:], "name": food["name"], "grams": ing["grams"], "state": ing["state"]}
        if ing.get("cookedInRecipe"):
            out["cookedInRecipe"] = True
        if "measure" in ing:
            out["measure"] = ing["measure"]
        ingredients.append(out)
    # An ingredient that isn't counted still decides who can eat the dish. One that names an animal food must say its
    # diet ("diet": the least restrictive diet that can eat it, so "vegan" for "vegetable or chicken stock"), unless
    # the recipe makes it optional.
    for n in src.get("notCounted") or []:
        if n.get("why", "").startswith(("optional", "herb, optional", "seasoning, optional", "spice, optional")):
            continue
        if "diet" in n:
            if n["diet"] not in DIET_RANK:
                raise RecipeError(f"{rid}: not-counted '{n['text']}': diet must be one of {sorted(DIET_RANK)}")
            diet = min(diet, DIET_RANK[n["diet"]])
        elif ANIMAL_WORDS.search(n["text"]):
            raise RecipeError(f"{rid}: not-counted '{n['text']}' names an animal food, so it needs a 'diet'")
    return {
        "id": rid, "title": src["title"], "servings": src["servings"],
        "diet": {v: k for k, v in DIET_RANK.items()}[diet],
        "source": ({**src["source"], "url": refs[src["source"]["ref"]]["url"]} if published else src["source"]),
        "ingredients": ingredients, "steps": src["steps"],
        "safety": safety_steps(kinds, rules, rid, published),
        **({"notCounted": [{k: v for k, v in n.items() if k != "diet"} for n in src["notCounted"]]} if src.get("notCounted") else {}),
    }


def build(source_dir: Path = HERE / "source", foods: dict | None = None) -> dict:
    foods, rules, refs = foods or load_foods(), load_safety(), load_ref_ids()
    recipes = [build_one(json.loads(p.read_text(encoding="utf-8")), foods, rules, refs) for p in sorted(source_dir.glob("*.json"))]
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
    ing = ingredient_foods(data["recipes"])
    OUT_INGREDIENTS.write_text(json.dumps(ing, separators=(",", ":"), ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"recipes: {len(data['recipes'])}; fallback ingredient foods: {sum(len(t['foods']) for t in ing['tables'].values())}")


if __name__ == "__main__":
    main()
