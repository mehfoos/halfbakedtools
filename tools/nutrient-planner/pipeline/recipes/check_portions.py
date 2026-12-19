"""Check every published recipe's USDA portion weights against SR Legacy food_portion.csv.

The recipe files record each household measure's USDA portion ("usda" FDC id, "portion" = the portion's modifier, of
amount 1) and its gram weight ("portionGrams"); this reads the archived SR Legacy zip (references.json, "usda-sr") and
checks each one. Run by hand when recipes change; the result goes in VERIFICATION.md.

Run: python3 -I tools/nutrient-planner/pipeline/recipes/check_portions.py --sr-zip FoodData_Central_sr_legacy_food_csv_2018-04.zip
"""
from __future__ import annotations

import argparse
import csv
import io
import json
import sys
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--sr-zip", required=True)
    args = ap.parse_args()
    with zipfile.ZipFile(args.sr_zip) as zf:
        name = next(n for n in zf.namelist() if n.endswith("/food_portion.csv"))
        rows = list(csv.DictReader(io.TextIOWrapper(zf.open(name), encoding="utf-8")))
    portions = {(r["fdc_id"], r["modifier"]): float(r["gram_weight"]) for r in rows if float(r["amount"] or 0) == 1}
    bad = checked = 0
    for p in sorted((HERE / "source").glob("*.json")):
        for ing in json.loads(p.read_text(encoding="utf-8"))["ingredients"]:
            m = ing.get("measure") or {}
            for part in [k for k in ("drained", "total", "cup") if k in m["tin"]] if "tin" in m else ():
                w = m["tin"][part]
                checked += 1
                got = portions.get((str(w["usda"]), w["portion"]))
                if got != w["grams"]:
                    bad += 1
                    print(f"{p.stem}: {m['text']!r}: USDA {w['usda']} '{w['portion']}' is {got}, file says {w['grams']}")
            if "portionGrams" not in m:
                continue
            checked += 1
            got = portions.get((str(m["usda"]), m["portion"]))
            if got != m["portionGrams"]:
                bad += 1
                print(f"{p.stem}: {m['text']!r}: USDA {m['usda']} '{m['portion']}' is {got}, file says {m['portionGrams']}")
    print(f"portions checked: {checked}, mismatches: {bad}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
