"""Build data/growth.json (height, weight, body mass index, head size) and data/growth-england.json from the owner's copies.

    python3 -I pipeline/build_growth.py FOLDER_WITH_THE_COPIES

Python standard library, plus pdftotext and pdftocairo (Poppler) for the PDF tables. Every file is checked against
its SHA-256 in references.json first. No value is estimated or filled in: L, M and S, percentiles, standard deviation
lines and means are copied as printed. Before writing, the script recalculates the sources' own printed columns from
L, M and S and stops if any differs by more than rounding allows, so a misread column can't pass.

Format of a segment (one table of one source): kind "lms" (L, M, S), "lines" (values at each named line) or "mean";
"age" says how its rows are chosen: "day" (one row per day), "month" (completed months), "round" (completed months, plus one when more than 15 days are left over: Thailand's own rule), "midmonth" (CDC's rows at
0.5, 1.5, ... months, each for the month around it), "year" (completed years) or "nearest" (the nearest printed age; "to" is the last completed month it is used for). "less": taken off every value (Japan from 2 years: standing height).
"top": the last percentile the source prints, where nothing past it is given (CDC's body mass index). "whos": WHO's rows, repeated in
a country's own file. "birthOnly": the birth row is for the day of birth only. "stand": rows from this age are standing height, so not used before it. "ages" are in
that unit ("midmonth" and "nearest" in months).
"""
import csv
import hashlib
import json
import math
import re
import subprocess
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree

TOOL = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1])
SHA = {c["file"]: c.get("sha256") for s in json.loads((TOOL / "references.json").read_text("utf8"))["sources"] for c in s["ownerCopy"]}
P_Z = {"P3": -1.880794, "P5": -1.644854, "P10": -1.281552, "P15": -1.036433, "P25": -0.674490, "P50": 0.0,
       "P75": 0.674490, "P85": 1.036433, "P90": 1.281552, "P95": 1.644854, "P97": 1.880794, "P1": -2.326348, "P99": 2.326348}
SEVEN = ["P3", "P10", "P25", "P50", "P75", "P90", "P97"]
checked = 0


def path(name):
    p = SRC / name
    if hashlib.sha256(p.read_bytes()).hexdigest() != SHA.get(name):
        raise SystemExit(f"{name}: not the copy recorded in references.json")
    return p


def value(l, m, s, z):
    return m * math.exp(s * z) if abs(l) < 1e-9 else m * (1 + l * s * z) ** (1 / l)


def check(where, l, m, s, printed, tolerance):
    """printed: {z: value}. Compares the source's own columns with the values its L, M and S give."""
    global checked
    for z, want in printed.items():
        got = value(l, m, s, z)
        if abs(got - want) > tolerance(m):
            raise SystemExit(f"{where}: z {z} gives {got:.3f}, the source prints {want}")
        checked += 1


def xlsx(name, sheet=1):
    n = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
    with zipfile.ZipFile(path(name)) as z:
        shared = []
        if "xl/sharedStrings.xml" in z.namelist():
            shared = ["".join(t.text or "" for t in si.iter(n + "t")) for si in ElementTree.fromstring(z.read("xl/sharedStrings.xml"))]
        out = []
        for row in ElementTree.fromstring(z.read(f"xl/worksheets/sheet{sheet}.xml")).iter(n + "row"):
            cells = {}
            for c in row:
                v = c.find(n + "v")
                if v is not None:
                    col = 0
                    for ch in re.match(r"[A-Z]+", c.get("r")).group():
                        col = col * 26 + ord(ch) - 64
                    cells[col - 1] = shared[int(v.text)] if c.get("t") == "s" else v.text
            out.append([cells.get(i) for i in range(max(cells, default=-1) + 1)])
        return out


def pdf(name):
    return subprocess.run(["pdftotext", "-layout", str(path(name)), "-"], check=True, capture_output=True).stdout.decode("utf8")


def num(x):
    f = float(x)
    return int(f) if f == int(f) else f


def excel(x, places=4):
    """Excel stores 0.1395 as 0.13950000000000001; the tables give L, M and S to four places."""
    return num(round(float(x), places))


def lms(age, rows):
    return {"kind": "lms", "age": age, "ages": [num(r[0]) for r in rows], "L": [r[1] for r in rows], "M": [r[2] for r in rows], "S": [r[3] for r in rows]}


def lines(age, names, rows):
    for r in rows:
        assert len(r) == len(names) + 1, r
        assert all(a < b for a, b in zip(r[1:], r[2:])), f"not low to high: {r}"
    return {"kind": "lines", "age": age, "ages": [num(r[0]) for r in rows], "names": names, "values": [r[1:] for r in rows]}


# WHO: daily tables from birth to 5 years (days 0 to 1856), then completed months 61 to 228 (weight to 120).
def who(kind, sex, name, age, first, last):
    rows = xlsx(name)
    head = rows[0]
    out = []
    for r in rows[1:]:
        d = dict(zip(head, r))
        l, m, s = excel(d["L"]), excel(d["M"]), excel(d["S"], 5)
        zs = {z: float(d[c]) for z, c in ((-3, "SD3neg"), (-2, "SD2neg"), (-1, "SD1neg"), (0, "SD0"), (1, "SD1"), (2, "SD2"), (3, "SD3"))}
        check(f"{name} {r[0]}", l, m, s, zs, lambda m: 0.0015 + m * 0.0003)
        out.append((int(r[0]), l, m, s))
    assert [r[0] for r in out] == list(range(first, last + 1)), name
    return lms(age, out)


# CDC: length and weight from birth to 36 months (used up to 24), then stature and weight from 24 to 240 months.
# United States: CDC's own charts from 2 years; under 2 CDC recommends WHO's, so its older infant tables aren't used.
def cdc(sex, name, extra=(), last=240):
    rows = [x.split(",") for x in path(name).read_text("utf-8-sig").split()]
    out = []
    for r in rows[1:]:
        d = dict(zip(rows[0], r))
        if d["Sex"] != sex:  # also skips the heading line repeated between the sexes
            continue
        a, l, m, s = (float(d[k]) for k in ("Agemos", "L", "M", "S"))
        check(f"{name} {a}", l, m, s, {P_Z[p]: float(d[p]) for p in SEVEN + ["P5", "P95", *extra]}, lambda m: 0.002)
        if 24 < a < last and a % 1:  # the head size file also has a last row at exactly 36 months
            out.append((a, l, m, s))
    assert [r[0] for r in out] == [i + 0.5 for i in range(24, last)]
    return lms("midmonth", out)


# United Kingdom: the British 1990 reference from 4 years, by month. Before that the file repeats WHO's standard, so those rows are left out.
def uk(sex):
    rows = list(csv.reader(path("rcpch_uk-who-0-20-preterm.csv").read_text("utf-8-sig").splitlines()))
    own = [d for d in (dict(zip(rows[0], r)) for r in rows[1:]) if d["Chart"] == "British1990" and float(d["Years"]) >= 4]
    assert len(own) == 193 and all(abs(float(d["Years"]) * 12 - 48 - i) < 0.01 for i, d in enumerate(own))
    out = {}
    for key, col, to in (("height", "Height", 240), ("weight", "Weight", 240), ("bmi", "BMI", 240), ("head", "OFC", 216 if sex == "Male" else 204)):
        seg = [(48 + i, *(float(d[f"{col}{sex}{x}"]) for x in "LMS")) for i, d in enumerate(own) if d[f"{col}{sex}M"]]
        assert [r[0] for r in seg] == list(range(48, to + 1)), (key, seg[-1])
        out[key] = [lms("nearest", seg) | {"to": to}]
    return out


# Korea: its own reference from 36 months; before that the file repeats WHO's standard, so those rows are left out.
def korea(sheet, sex, first=0, last=227):
    out, whos = [], []
    for r in xlsx("kdca2017_growth-data-table.xlsx", sheet)[2:]:
        if not r or r[0] != sex:
            continue
        month, l, m, s = int(r[2]), excel(r[3]), excel(r[4]), excel(r[5])
        names = ["P1", "P3", "P5", "P10", "P15", "P25", "P50", "P75", "P85", "P90", "P95", "P97", "P99"]
        zs = {P_Z[n]: float(v) for n, v in zip(names, r[6:19])} | {z: float(v) for z, v in zip((-3, -2, -1, 0, 1, 2, 3), r[19:26])}
        check(f"Korea {sheet} {sex} {month}", l, m, s, zs, lambda m: 0.051 + m * 0.0004)
        (out if month >= 36 else whos).append((month, l, m, s))
    assert [r[0] for r in whos + out] == list(range(first, last + 1)), (sheet, sex)
    # Its body mass index starts at 24 months, so those rows (WHO's) are kept from its own file.
    return [lms("month", whos) | {"before": 36, "whos": True}, lms("month", out)] if first else [lms("month", out)]


# China: under 7 years at printed ages (every month to 2 years, then every 3 months); 7 to 18 years height only.
def china_under7(code, ages=(*range(0, 25), *range(27, 84, 3)), to=83):
    text = pdf("nhc2022_wst-423-2022-under-7.pdf")

    def table(c):
        m = re.search(rf"表\s*{re.escape(c)}\s+(?:7 岁以下|0～3 岁)[^\n]*\n(.*?)\n\s*(?:注：|表\s*[AB]\.\d+\s+(?!（续）))", text, re.S)
        rows = []
        for line in m.group(1).split("\n"):
            r = re.match(r"^\s*(?:(\d+)\s*岁)?\s*(?:(\d+)\s*月)?\s+((?:\d+\.\d\s*){7})$", line)
            if r and (r.group(1) or r.group(2)):
                rows.append([int(r.group(1) or 0) * 12 + int(r.group(2) or 0)] + [num(x) for x in r.group(3).split()])
        assert [r[0] for r in rows] == list(ages), (c, [r[0] for r in rows])
        return rows

    rows = table(f"A.{code}")
    for a, b in zip(rows, table(f"B.{code}")):
        assert a[4] == b[4], f"China {code}: the 50th percentile and the median differ at {a[0]} months"
    return lines("nearest", SEVEN, rows) | {"to": to, "birthOnly": True}  # the standard is for children under 7 years (84 months)


def china_height_7_18(code):
    text = pdf("nhc2018_wst-612-2018-height-7-18.pdf")
    part = text.split(f"表A.{code} ")[-1].split("表A.")[0]
    rows = [[num(x) for x in m.group().split()] for m in re.finditer(r"^\s*\d+(?:\s+\d+\.\d\d){5}", part, re.M)]
    assert [r[0] for r in rows] == list(range(7, 19)), rows
    return lines("year", ["SD-2", "SD-1", "SD0", "SD1", "SD2"], rows)


# India: height and weight are printed side by side, boys first (Tables II and III, then IV and V; VI and VII are BMI).
def india():
    text = pdf("iap2015_growth-charts-5-18.pdf")
    text = text[text.index("TABLE II HEIGHT"):re.search(r"TABLE VI\s*(?!H|W)", text[text.index("TABLE V WEIGHT"):]).start() + text.index("TABLE V WEIGHT")]
    rows = []
    for line in text.split("\n"):
        v = re.findall(r"\d+\.\d+", line)
        if len(v) == 18 and v[0] == v[9] and re.fullmatch(r"[\d.\s]+", line):
            rows.append([float(x) for x in v])
    ages = [5 + i / 2 for i in range(27)]
    assert [r[0] for r in rows] == ages * 2
    seg = lambda part, k: lines("nearest", SEVEN, [[r[0] * 12] + r[k + 1:k + 8] for r in part]) | {"to": 216}
    # Tables VI (boys) and VII (girls), side by side: 3rd to 50th percentiles, then the lines that meet an adult body
    # mass index of 23 and 27, which the Academy uses for overweight and obesity.
    text = pdf("iap2015_growth-charts-5-18.pdf")
    bmi = [[float(x) for x in re.findall(r"\d+\.\d+", line)] for line in text[text.index("23     27     SD"):].split("\n") if re.fullmatch(r"[\d.\s]+", line)]
    bmi = [v for v in bmi if len(v) == 18 and v[0] == v[9]]
    assert [r[0] for r in bmi] == ages
    # The heads of the two columns also give the percentile each line is for boys and for girls.
    heads = re.findall(r"Eq\((\d\d)\)", text)
    assert heads == ["71", "90", "75", "95"], heads
    fat = lambda k: lines("nearest", ["P3", "P5", "P10", "P25", "P50", *(f"{n}{p}" for n, p in zip(("Over", "Obese"), heads[k // 9 * 2:]))], [[r[0] * 12] + r[k + 1:k + 8] for r in bmi]) | {"to": 216}
    return {"boys": {"height": seg(rows[:27], 0), "weight": seg(rows[:27], 9), "bmi": fat(0)}, "girls": {"height": seg(rows[27:], 0), "weight": seg(rows[27:], 9), "bmi": fat(9)}}


def japan():
    text = pdf("mext2025_school-health-survey-r6.pdf")
    part = text[text.index("令和６年度    身長・体重の平均値"):]
    rows = []
    for m in re.finditer(r"(?<!\d)(\d{1,2})\s*歳?\s+(\d{2,3}\.\d)\s+(\d{2}\.\d)\s+\d+\.\d\d\s+\d+\.\d\d", part):
        rows.append((int(m.group(1)), float(m.group(2)), float(m.group(3))))
    assert [r[0] for r in rows] == list(range(5, 18)) * 2, rows
    seg = lambda part, k: {"kind": "mean", "age": "year", "ages": [r[0] for r in part], "values": [r[k] for r in part]}
    return {"boys": {"height": seg(rows[:13], 1), "weight": seg(rows[:13], 2)}, "girls": {"height": seg(rows[13:], 1), "weight": seg(rows[13:], 2)}}


# Japan under 6 and a half: L, M and S by month from the technical report on the 2023 survey (Tables 8-1 to 8-6). From
# 24 months its M is lying length and its printed heights are 0.8 cm lower, for standing, so that is kept as "less".
# Weight on days 0 to 4 is printed as measured percentiles only. Rows 0.25 and 0.50 months have no height or head size.
def japan_young():
    text = pdf("mhlw2025_infant-growth-curves-report.pdf")
    out = {"boys": {}, "girls": {}}
    for k, sex, table, unit in (("weight", "boys", 1, 1000), ("weight", "girls", 2, 1000), ("height", "boys", 3, 1), ("height", "girls", 4, 1), ("head", "boys", 5, 1), ("head", "girls", 6, 1)):
        part = text[text.index(f"表8-{table} "):text.index(f"表8-{table + 1} ") if table < 6 else None]
        days, young, old = [], [], []
        for line in part.split("\n"):
            if m := re.match(r"^\s*\((\d)日･実測値\)\s+((?:\d+\.\d+\s*){7})$", line):
                days.append([int(m.group(1))] + [float(x) for x in m.group(2).split()])
            elif m := re.match(r"^\s*(\d+(?:\.\d\d)?)((?:\s+-?\d+\.\d+){10})$", line):
                a, v = float(m.group(1)), [float(x) for x in m.group(2).split()]
                l, mid, s = v[0], round(v[1] / unit, 4), v[2]
                stand = k == "height" and (a > 24 or (a == 24 and any(r[0] == 24 for r in young)))
                less = 0.8 if stand else 0
                check(f"Japan {k} {sex} {a}", l, mid, s, {P_Z[n]: x + less for n, x in zip(SEVEN, v[3:])}, lambda m: 0.0055 if k == "weight" else 0.0515)
                (old if stand else young).append((a, l, mid, s))
        first = [0, *[i / 4 for i in range(3, 48)]] if k != "weight" else [i / 4 for i in range(1, 48)]
        assert [r[0] for r in young] == first + list(range(12, {"height": 25, "weight": 76, "head": 37}[k])), (table, [r[0] for r in young])
        if k == "height":
            assert [r[0] for r in old] == list(range(24, 76))
            out[sex][k] = [lms("nearest", young) | {"before": 24, "birthOnly": True}, lms("nearest", old) | {"less": 0.8, "to": 77}]
        elif k == "head":
            out[sex][k] = [lms("nearest", young) | {"birthOnly": True}]
        else:
            assert [r[0] for r in days] == list(range(5))
            out[sex][k] = [lines("day", SEVEN, days), lms("nearest", young) | {"to": 77}]
    japan_published(out)
    return out


# The agency's published tables print the same curves at the middle of each band of ages (Tables 1 and 2): compared.
def japan_published(out):
    global checked
    text = pdf("cfa2024_infant-growth-survey-r5.pdf")
    middles = [*[i + 0.5 for i in range(1, 12)], *range(15, 76, 6)]
    for k, table in (("weight", "表１"), ("height", "表２")):
        part = re.search(rf"^\s*{table} 一般調査及び病院調査による身体発育値.*?(?=^\s*表)|^\s*{table} 一般調査.*", text, re.S | re.M).group()
        rows = [[float(x) for x in m.group(1).split()] for m in re.finditer(r"^\s*\S*?\s?月未満\s+((?:\d+\.\d+\s*){14})$", part, re.M)]
        assert len(rows) == len(middles), (k, len(rows))
        for sex, a in (("boys", 0), ("girls", 7)):
            for mid, r in zip(middles, rows):
                seg = next(s for s in out[sex][k] if s["kind"] == "lms" and mid in s["ages"] and mid < s.get("before", 99))
                i = seg["ages"].index(mid)
                check(f"Japan published {k} {sex} {mid}", seg["L"][i], seg["M"][i], seg["S"][i], {P_Z[n]: x + seg.get("less", 0) for n, x in zip(SEVEN, r[a:a + 7])}, lambda m: 0.0055 if k == "weight" else 0.0515)


# Thailand: Tables 6 (weight) and 7 (height), 6 to 19 years by month. The digits are drawn as outlines, so there is no
# text to extract: each outline is recognised by its number of points and by its holes, the same on every page. The tables
# print five classes; a line is the edge of a class. The top of each class and the bottom of the next must be 0.1 apart,
# so every figure is checked against a second one.
def thailand():
    global checked
    name = "thmoph2021_growth-reference-6-19-manual.pdf"
    digit = {13: "1", 43: "2", 65: "3", 14: "4", 47: "5", 21: "7", 49: "8"}
    out = {s: {k: [] for k in ("height", "weight")} for s in ("boys", "girls")}
    for page in range(26, 52):
        svg = subprocess.run(["pdftocairo", "-svg", "-f", str(page), "-l", str(page), str(path(name)), "-"], check=True, capture_output=True).stdout.decode("utf8")
        shapes = []
        for tag in re.findall(r"<path ([^>]*)/>", svg):
            if "transform" in tag or not re.search(r'fill="rgb\(1\d\.\d+%, 1\d\.\d+%, 1\d', tag):
                continue
            for part in re.split(r"(?=M )", re.search(r'\bd="([^"]*)"', tag).group(1)):
                v = [float(x) for x in re.findall(r"-?\d+\.?\d*", part)]
                x, y = v[0::2], v[1::2]
                if len(x) > 10 and max(x) - min(x) <= 8 and max(y) - min(y) <= 6 and 235 < min(x) < 530 and 60 < min(y) < 830:
                    shapes.append((min(x), min(y), max(x), max(y), len(x)))
        shapes.sort(key=lambda g: -(g[3] - g[1]) * (g[2] - g[0]))
        glyphs = []  # outlines, each with the holes inside it
        for g in shapes:
            home = next((q for q, _ in glyphs if g[0] >= q[0] - 0.05 and g[2] <= q[2] + 0.05 and g[1] >= q[1] - 0.05 and g[3] <= q[3] + 0.05), None)
            if home:
                next(h for q, h in glyphs if q is home).append(g)
            else:
                glyphs.append((g, []))
        marks = []
        for g, holes in glyphs:
            if g[4] == 25:
                c = "0" if holes else "."
            elif g[4] == 38:  # 6 has its hole low, 9 high; the page is turned, so low is to the right
                c = "6" if holes[0][0] + holes[0][2] > g[0] + g[2] else "9"
            else:
                c = digit[g[4]]
            marks.append((g[2], g[3], g[1], c))
        rows = []
        for m in sorted(marks):
            if rows and m[0] - rows[-1][-1][0] < 4:
                rows[-1].append(m)
            else:
                rows.append([m])
        for row in rows:
            cells, last = [], None
            for _, start, end, c in sorted(row, key=lambda m: -m[1]):
                if last is not None and last - start < 3:
                    cells[-1] += c
                else:
                    cells.append(c)
                last = end
            assert len(cells) == 18 and all(re.fullmatch(r"\d{2,3}\.\d", c) for c in cells[2:]), (page, cells)
            month = int(cells[0]) * 12 + int(cells[1])
            for sex, first in (("girls", 2), ("boys", 10)):
                v = [round(float(c) * 10) for c in cells[first:first + 8]]
                assert all(v[i + 1] - v[i] == 1 for i in (0, 2, 4, 6)) and v == sorted(v), (page, cells)
                checked += 4
                out[sex]["weight" if page < 39 else "height"].append([month, v[1] / 10, v[3] / 10, v[4] / 10, v[6] / 10])
    for sex in out:
        for k, rows in out[sex].items():
            assert [r[0] for r in rows] == list(range(72, 229)), (sex, k)
            assert all(0 <= round((b - a) * 10) <= 12 for x, y in zip(rows, rows[1:]) for a, b in zip(x[1:], y[1:])), (sex, k)
            out[sex][k] = [lines("round", ["SD-2", "SD-1.5", "SD1.5", "SD2"], rows)]
    return out


# England: share of children measured at school who were under the 2nd or at or above the 95th centile for body mass
# index, by ethnic group (Table 3 of the annual report). Shares only: the programme prints no heights by ethnic group.
def england():
    t = "{urn:oasis:names:tc:opendocument:xmlns:table:1.0}"
    with zipfile.ZipFile(path("ohid2026_ncmp-2025-26-data-tables.ods")) as z:
        root = ElementTree.fromstring(z.read("content.xml"))
    table = next(x for x in root.iter(t + "table") if x.get(t + "name") == "Table_3")
    rows = [["".join(c.itertext()) for c in row for _ in range(min(20, int(c.get(t + "number-columns-repeated", 1))))] for row in table.iter(t + "table-row")]
    head = next(r for r in rows if r[0] == "School year")
    assert head[2:6] == ["BMI category", "Ethnic group", "Number of children in BMI category", "Prevalence %, persons"] and head[8] == "Number of children measured", head
    out = {}
    for r in rows:
        for year, key in (("Reception", "4 to 5"), ("Year 6", "10 to 11")):
            for category, short in (("Underweight", "under"), ("Obesity (including severe obesity)", "obese")):
                if r[0].startswith(year) and r[2] == category:
                    n, total = (int(r[i].replace(",", "")) for i in (4, 8))
                    assert abs(100 * n / total - float(r[5])) < 0.051, r
                    out.setdefault(r[3], {}).setdefault(key, {})[short] = float(r[5])
                    out[r[3]][key]["measured"] = total
    assert len(out) == 17 and all(len(g) == 2 and all(len(a) == 3 for a in g.values()) for g in out.values()), out
    return out


def main():
    data = {"_comment": "Built by pipeline/build_growth.py from the copies in references.json. Do not edit by hand."}
    refs = data["refs"] = {}
    refs["who"] = {sex: {
        "height": [who("height", sex, f"who2006_lhfa-{sex}-zscore-expanded.xlsx", "day", 0, 1856), who("height", sex, f"who2007_hfa-{sex}-z.xlsx", "month", 61, 228)],
        "weight": [who("weight", sex, f"who2006_wfa-{sex}-zscore-expanded.xlsx", "day", 0, 1856), who("weight", sex, f"who2007_wfa-{sex}-z.xlsx", "month", 61, 120)],
        "bmi": [who("bmi", sex, f"who2006_bfa-{sex}-zscore-expanded.xlsx", "day", 0, 1856), who("bmi", sex, f"who2007_bfa-{sex}-z.xlsx", "month", 61, 228)],
        "head": [who("head", sex, f"who2006_hcfa-{sex}-zscore-expanded.xlsx", "day", 0, 1856)],
    } for sex in ("boys", "girls")}
    refs["china"] = {sex: {"height": [china_under7(h) | {"stand": 24}, china_height_7_18(o)], "weight": [china_under7(w)],
        "bmi": [china_under7(b) | {"stand": 24}], "head": [china_under7(c, (*range(0, 25), 27, 30, 33, 36), 36)]} for sex, w, h, o, b, c in (("boys", 1, 3, 1, 9, 11), ("girls", 2, 4, 2, 10, 12))}
    refs["india"] = {s: {k: [v] for k, v in d.items()} for s, d in india().items()}
    refs["us"] = {sex: {"height": [cdc(c, "cdc2000_statage.csv")], "weight": [cdc(c, "cdc2000_wtage.csv")], "bmi": [cdc(c, "cdc2000_bmiagerev.csv", ["P85"]) | {"top": 97}],
        "head": [cdc(c, "cdc2000_hcageinf.csv", last=36)]} for sex, c in (("boys", "1"), ("girls", "2"))}
    young = japan_young()
    refs["japan"] = {s: {k: [*young[s][k], *([d[k]] if k in d else [])] for k in young[s]} for s, d in japan().items()}
    refs["korea"] = {sex: {"height": korea(1, c), "weight": korea(2, c), "bmi": korea(3, c, 24), "head": korea(7, c, 0, 72)} for sex, c in (("boys", "1"), ("girls", "2"))}
    refs["thailand"] = thailand()
    refs["uk"] = {"boys": uk("Male"), "girls": uk("Female")}
    (TOOL / "data" / "growth-england.json").write_text(json.dumps(england(), ensure_ascii=False, indent=1) + "\n", "utf8")
    out = TOOL / "data" / "growth.json"
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", "utf8")
    print(f"{out.name}: {out.stat().st_size} bytes; {checked} printed values recalculated from L, M and S and matched")


main()
