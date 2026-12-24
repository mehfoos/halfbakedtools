"""Copies tables of two US handbooks from their PDFs into pipeline/scans/, where build_tables.py reads them.

    python3 -I pipeline/copy_handbooks.py <folder with the PDFs>

The folder holds usda_wood-handbook_chapter-04.pdf, usda_wood-handbook_chapter-05.pdf and mil-hdbk-5j.pdf; the script checks
their SHA-256. It needs pdftotext (poppler). Every number is read by the program. What is written here is which column of
which alloy table to take, the name of the alloy in plain words, and the few marks that the PDF's text leaves out (≤).
"""
import hashlib, html, re, subprocess, sys
from pathlib import Path

FILES = {
    "usda_wood-handbook_chapter-04.pdf": "8459aad8c6643e635f1d0c443f9e796e82ef8d650920d89838932bef8cd24880",
    "usda_wood-handbook_chapter-05.pdf": "724c99666ad364c4bd13022b5b1db09bb391166eace37bd920fee1f8d2d23204",
    "mil-hdbk-5j.pdf": "77e65bae363a4ce2f5e085434ce06e2c73d9ff1f75e8d47e0fc64afac32979eb",
}
ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else sys.exit(__doc__)
OUT = Path(__file__).resolve().parent / "scans"

# everyspec.com writes a new file ID into every download of MIL-HDBK-5J. Nothing else in the file differs, so the ID of the copy that was read is put back before the check.
FILE_ID = re.compile(rb"(/ID \[<4e9cbab943e072d2c10dae8c97ce8648><)[0-9a-f]{32}(>\])")
READ_ID = rb"\g<1>860209875ece158e2b709e7369d7b7bf\2"
for _name, _sum in FILES.items():
    if hashlib.sha256(FILE_ID.sub(READ_ID, (ROOT / _name).read_bytes())).hexdigest() != _sum:
        sys.exit(f"{_name} is not the file that was read")


def layout(name):
    return subprocess.run(["pdftotext", "-layout", str(ROOT / name), "-"], check=True, capture_output=True, text=True).stdout


def write(name, source, pdf, columns, left_out, blocks):
    """blocks: [(page, group, rows)]"""
    out = [f"# {source} Copied by pipeline/copy_handbooks.py.", f"# SHA-256 of the PDF copied from: {FILES[pdf]}", f"# {columns}", *([f"# Left out: {left_out}"] if left_out else [])]
    for page, group, rows in blocks:
        out += ["", f"## {page}: {group}", *(" | ".join(r) for r in rows)]
    (OUT / f"{name}.txt").write_text("\n".join(out) + "\n", encoding="utf-8")
    print(name, sum(len(b[2]) for b in blocks), "rows")


# ---------------------------------------------------------------- the Wood Handbook

BOOK = "Forest Products Laboratory, Wood Handbook, General Technical Report FPL-GTR-282 (2021), "
C4, C5 = "usda_wood-handbook_chapter-04.pdf", "usda_wood-handbook_chapter-05.pdf"


def table(text, start, end=r"^\s*a$|^\s*\d–\d+\s*$"):
    """The lines of a table, page by page: from each line that names it to its footnotes or the foot of the page."""
    on, out = False, []
    for line in text.split("\n"):
        if re.search(start, line):
            on = True
            out.append([])
        elif on and re.search(end, line):
            on = False
        elif on and line.strip():
            out[-1].append(line)
    return out


DATA = re.compile(r"^(.*?)\s*\b(Green|1[25]%)\s+(.*)$")


def species(group, name):
    """"Black" under "Oak, red" is "Oak, black (red oak)"; "Black" under "Ash" is "Ash, black"."""
    name = name.lower() if name.startswith("Interior") else name[0].lower() + name[1:] if name.split()[0] in WORDS else name
    family, _, kind = group.partition(", ")
    return f"{family}, {name} ({kind} {family.lower()})" if kind else f"{group}, {name}"


# First words of names that are not names of places or persons.
WORDS = set("""Balsam Big Bigleaf Bigtooth Bitternut Black Blue Bur Cherrybark Chestnut Coast Cucumbertree Eastern Grand Green Incense Interior Jack Laurel Live Loblolly
    Lodgepole Longleaf Mockernut Mountain Noble Northern Nutmeg Old Old-growth Overcup Paper Pecan Pignut Pin Pitch Pond Ponderosa Post Quaking Red Rock Sand Scarlet
    Shagbark Shellbark Shortleaf Silver Slash Slippery Southern Spruce Subalpine Sugar Swamp Sweet Water Western White Willow Yellow Young Young-growth""".split())


def us_woods():
    blocks, group, kind, name = {}, "", "", ""
    for page in table(layout(C5), r"Table 5–3a\. Strength"):
        for line in page:
            s = line.strip()
            m = DATA.match(line)
            if s in ("Hardwoods", "Softwoods"):
                kind, group = s, ""
            elif m:
                if m[2] == "Green":
                    name = m[1]
                    if not name.strip():  # green ash: its own name reads as the word "Green" of the next column
                        name = " Green"
                        m = DATA.match(" x " + s[len("Green"):].strip())
                    group = group if name.startswith(" ") else ""
                    label = species(group, name.strip()) if group else name.strip()
                cells = m[3].split()
                assert len(cells) == 10, line
                blocks.setdefault(kind, []).append([label, "green" if m[2] == "Green" else m[2].replace("%", " %"), *cells])
            elif not re.search(r"\(|bending|Com-|names|Modulus|\bof\b|Work", s):
                group = re.sub(r"—con\.$", "", s)
                group = {"Hickory, trued": "Hickory, true", "Douglas-fire": "Douglas-fir"}.get(group, group)  # a raised footnote letter
    write("wood-us", BOOK + "table 5–3a.", C5,
          "name | moisture | specific gravity | modulus of rupture (kPa) | modulus of elasticity (MPa) | work to maximum load (kJ/m3) | impact bending (mm) | compression parallel to grain (kPa) | compression perpendicular to grain (kPa) | shear parallel to grain (kPa) | tension perpendicular to grain (kPa) | side hardness (N)",
          "", [("5-4 to 5-8", k, v) for k, v in blocks.items()])


def imported_woods():
    rows, group = [], ""
    for page in table(layout(C5), r"Table 5–5a\. Mechanical"):
        body = page[next(i for i, x in enumerate(page) if re.search(r"originb", x)) + 1:]
        # A name can run on in the second line, before the values for 12 %, or have a line of its own.
        for i, line in enumerate(body):
            m = DATA.match(line)
            if not m:
                if line.strip().endswith("group"):
                    group = line.strip()
                elif rows:
                    rows[-1][0] += " " + line.strip()
                continue
            cells = m[3].split()
            if m[2] == "Green":
                if not line.startswith(" "):
                    group = ""
                origin = cells.pop()
                assert origin in ("AF", "AM", "AS") and len(cells) == 7, line
                rows.append([(f"{group}: " if group else "") + m[1].strip(), "green", *cells, origin])
            else:
                if m[1].strip():
                    rows[-1][0] += " " + m[1].strip()
                gravity = cells.pop(0) if len(cells) == 7 else "—"
                assert len(cells) == 6 and gravity == "—", line
                rows.append([None, m[2].replace("%", " %"), "—", *cells, rows[-1][-1]])
    for i, r in enumerate(rows):
        r[0] = r[0] or rows[i - 1][0]
        assert re.search(r"\(.*\)$|meranti$", r[0]), r
    write("wood-imported", BOOK + "table 5–5a.", C5,
          "name | moisture | specific gravity | modulus of rupture (kPa) | modulus of elasticity (MPa) | work to maximum load (kJ/m3) | compression parallel to grain (kPa) | shear parallel to grain (kPa) | side hardness (N) | origin (AF Africa, AM America, AS Asia)",
          "", [("5-18 to 5-20", "Imported woods", rows)])


def ratios(name, start, count, columns, title):
    blocks, group, kind = {}, "", ""
    boxes = words(C5, next(i for i, p in enumerate(layout(C5).split("\f"), 1) if re.search(start, p)))
    for line in side(boxes, start):
        s = " ".join(line)
        if s in ("Hardwoods", "Softwoods"):
            kind = s
        elif kind and re.fullmatch(r"(?:.*?\S )(?:(?:\d\.\d{3}|—) ?){%d}" % count, s):
            label, cells = " ".join(line[:-count]), line[-count:]
            blocks.setdefault(kind, []).append([label, *cells])
        elif kind and s == "Pine":
            blocks[kind].append([s])
        elif kind and re.match(r"^a$|EL may|are those", s):
            break
    for rows in blocks.values():
        under = False
        for r in rows:
            if r == ["Pine"]:
                under = True
            elif under and (r[0].split()[0] in ("Redwood", "Spruce,")):
                under = False
            elif under:
                r[0] = species("Pine", r[0])
    write(name, BOOK + title, C5, columns, "", [("5-2" if count == 5 else "5-3", k, [r for r in v if len(r) > 1]) for k, v in blocks.items()])


def conductivity():
    blocks, kind, group = {}, "", ""
    for page in table(layout(C4), r"Table 4–7\. Thermal"):
        margin = min(len(x) - len(x.lstrip()) for x in page)
        for line in page:
            s = line.strip()
            m = re.match(r"^(.*?)\s+(\d\.\d\d)\s+([\d.]+) \([\d.]+\)?\s+([\d.]+) \([\d.]+\)", line)
            if s in ("Hardwoods", "Softwoods"):
                kind, group = s, ""
            elif m:
                if len(m[1]) - len(m[1].lstrip()) <= margin:
                    group = ""
                blocks.setdefault(kind, []).append([species(group, m[1].strip()) if group else m[1].strip(), m[2], m[3], m[4]])
            elif kind and "Conductivity" not in s and "gravity" not in s and "Specific" not in s:
                group = {"Douglas fir": "Douglas-fir"}.get(s, s)
    write("wood-conductivity", BOOK + "table 4–7.", C4, "name | specific gravity | thermal conductivity, ovendry (W/m/K) | at 12 % moisture (W/m/K)", "values in Btu, and the resistivity.", [("4-15 and 4-16", k, v) for k, v in blocks.items()])


def heat_capacity():
    rows = []
    for page in table(layout(C4), r"Table 4–8\. Heat"):
        for line in page:
            m = re.match(r"^(\d{3})\s+(\d+) \(\d+\)\s+" + r"\s+".join([r"(\d\.\d) \(0\.\d\d\)"] * 4), line)
            if m:
                rows.append([m[2], *m.groups()[2:]])
    write("wood-heat-capacity", BOOK + "table 4–8.", C4, "temperature (°C) | heat capacity, ovendry | at 5 % | at 12 % | at 20 % moisture (kJ/kg/K)", "values in Btu.", [("4-17", "Wood", rows)])


# ---------------------------------------------------------------- words with their places on the page


def words(name, page):
    """(left, top, right, bottom, word), upright also where the table is printed sideways."""
    out = subprocess.run(["pdftotext", "-bbox", "-f", str(page), "-l", str(page), str(ROOT / name), "-"], check=True, capture_output=True, text=True).stdout
    found = [(*map(float, m.groups()[:4]), html.unescape(m[5])) for m in re.finditer(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', out)]
    tall, long = sum(w[3] - w[1] > 1.3 * (w[2] - w[0]) for w in found if len(w[4]) > 3), sum(len(w[4]) > 3 for w in found)
    return [(792 - w[3], w[0], 792 - w[1], w[2], w[4]) for w in found] if tall > long / 2 else found


def rows_of(found, gap=5):
    out = []
    for w in sorted(found, key=lambda w: (w[1] + w[3]) / 2):
        y = (w[1] + w[3]) / 2
        if out and y - out[-1][0] < gap:
            out[-1][1].append(w)
        else:
            out.append([y, [w]])
    return [sorted(r[1]) for r in out]


def side(found, start):
    """The words of the column of the page that a table stands in, line by line."""
    head = next(w for r in rows_of(found) for w in r if re.search(r"^5–[12]\.$", w[4]) and re.search(start, " ".join(x[4] for x in r)))
    left = head[0] < 300
    return [[w[4] for w in r] for r in rows_of([w for w in found if (w[0] < 306) == left and w[1] > head[1]], 4)]


# ---------------------------------------------------------------- MIL-HDBK-5J

MIL = "mil-hdbk-5j.pdf"
S, A, M, T, H, O = "Steels", "Aluminium alloys", "Magnesium alloys", "Titanium alloys", "Heat-resistant alloys", "Other metals"
# table, column (counted along the row "Basis"), its basis, group, alloy, "form; condition; thickness or diameter in inches"
PICKS = [
    ('2.2.1.0(b)', 1, 'S', S, 'AISI 1025 carbon steel', 'sheet, strip and plate; annealed; any'),
    ('2.2.1.0(b)', 2, 'S', S, 'AISI 1025 carbon steel', 'tubing; normalised; any'),
    ('2.3.1.0(c1)', 1, 'S', S, 'AISI 4130 steel', 'sheet, strip, plate and tubing; normalised, tempered and stress relieved; ≤ 0.188'),
    ('2.3.1.0(c1)', 5, 'S', S, 'AISI 8630 steel', 'sheet, strip and plate; normalised, tempered and stress relieved; ≤ 0.188'),
    ('2.3.1.0(f1)', 6, 'S', S, 'AISI 4340 steel', 'bar, forging and tubing; consumable-electrode vacuum-melted, quenched and tempered, 260 ksi; footnote'),
    ('2.3.1.0(f1)', 8, 'S', S, '300M steel', 'bar, forging and tubing; quenched and tempered, 280 ksi; ≤ 5.000'),
    ('2.3.1.0(f2)', 2, 'S', S, 'D6AC steel', 'sheet, strip and plate; quenched and tempered; ≤ 0.250'),
    ('2.4.1.0(d)', 3, 'S', S, '5Cr-Mo-V steel', 'sheet, strip and plate; quenched and tempered, 280 ksi; any'),
    ('2.4.3.0(b)', 1, 'S', S, '9Ni-4Co-0.30C steel', 'sheet, strip and plate; quenched and tempered; ≤ 0.249'),
    ('2.5.1.0(b)', 4, 'S', S, '250 maraging steel', 'bar; maraged at 482 °C; < 4.000'),
    ('2.5.3.0(b)', 1, 'A', S, 'AerMet 100 steel', 'bar and forging; solution treated and aged; ≤ 10.000, section ≤ 100 in2'),
    ('2.6.1.0(c)', 1, 'S', S, 'AM-350 stainless steel', 'sheet and strip; SCT 850; ≤ 0.187'),
    ('2.6.6.0(b)', 1, 'A', S, 'PH13-8Mo stainless steel', 'bar; H950; < 9.0'),
    ('2.6.7.0(b)', 1, 'S', S, '15-5PH stainless steel', 'bar; H900; ≤ 12'),
    ('2.6.7.0(b)', 3, 'S', S, '15-5PH stainless steel', 'bar; H1025; ≤ 12'),
    ('2.6.8.0(b)', 1, 'S', S, 'PH15-7Mo stainless steel', 'sheet, strip and plate; TH1050; 0.0015-0.500'),
    ('2.6.9.0(b)', 1, 'S', S, '17-4PH stainless steel', 'sheet, strip and plate; H900; ≤ 4.000'),
    ('2.6.9.0(b)', 3, 'S', S, '17-4PH stainless steel', 'sheet, strip and plate; H1025; ≤ 4.000'),
    ('2.6.10.0(b)', 1, 'A', S, '17-7PH stainless steel', 'sheet; TH1050; 0.015-0.187'),
    ('2.7.1.0(b)', 1, 'S', S, 'AISI 301 stainless steel', 'sheet and strip; annealed; ≤ 0.187'),
    ('2.7.1.0(b)', 4, 'A', S, 'AISI 301 stainless steel', 'sheet and strip; ½ hard; any'),
    ('2.7.1.0(b)', 8, 'A', S, 'AISI 301 stainless steel', 'sheet and strip; full hard; any'),
    ('3.2.1.0(b1)', 3, 'A', A, '2014-T6 aluminium alloy', 'sheet; T6; 0.040-0.249'),
    ('3.2.2.0(b)', 1, 'S', A, '2017-T4 aluminium alloy', 'bar and rod; T4, T451, T42; ≤ 8.000, section ≤ 50 in2'),
    ('3.2.3.0(b1)', 2, 'A', A, '2024-T3 aluminium alloy', 'sheet; T3; 0.010-0.128'),
    ('3.2.3.0(b1)', 6, 'A', A, '2024-T351 aluminium alloy', 'plate; T351; 0.250-0.499'),
    ('3.2.3.0(j1)', 1, 'A', A, '2024-T3 aluminium alloy', 'extrusion; T3, T3510, T3511; ≤ 0.249, section ≤ 20 in2'),
    ('3.2.7.0(b)', 2, 'A', A, '2124-T851 aluminium alloy', 'plate; T851; 1.501-2.000'),
    ('3.2.8.0(b1)', 1, 'A', A, '2219-T62 aluminium alloy', 'sheet and plate; T62; 0.020-2.000'),
    ('3.2.8.0(b2)', 3, 'A', A, '2219-T87 aluminium alloy', 'sheet; T87; 0.040-0.249'),
    ('3.2.13.0(c)', 1, 'S', A, '2618-T61 aluminium alloy', 'hand forging; T61; < 2.000, section ≤ 144 in2'),
    ('3.5.1.0(b1)', 1, 'S', A, '5052-O aluminium alloy', 'sheet and plate; O; 0.006-3.000'),
    ('3.5.1.0(b1)', 3, 'S', A, '5052-H34 aluminium alloy', 'sheet and plate; H34; 0.009-1.000'),
    ('3.5.2.0(b)', 1, 'A', A, '5083-O aluminium alloy', 'sheet and plate; O; 0.051-1.500'),
    ('3.5.3.0(b)', 1, 'A', A, '5086-O aluminium alloy', 'sheet and plate; O; 0.020-2.000'),
    ('3.5.3.0(b)', 5, 'S', A, '5086-H34 aluminium alloy', 'sheet and plate; H34; 0.009-1.000'),
    ('3.5.4.0(b)', 5, 'S', A, '5454-H34 aluminium alloy', 'sheet and plate; H34; 0.020-1.000'),
    ('3.5.5.0(b)', 1, 'S', A, '5456-O aluminium alloy', 'sheet and plate; O; 0.051-1.500'),
    ('3.6.1.0(b)', 1, 'S', A, '6013-T6 aluminium alloy', 'sheet; T6; 0.010-0.062'),
    ('3.6.2.0(b1)', 1, 'A', A, '6061-T4 aluminium alloy', 'sheet; T4; 0.010-0.249'),
    ('3.6.2.0(b1)', 4, 'A', A, '6061-T6 aluminium alloy', 'sheet; T6, T62; 0.010-0.249'),
    ('3.6.2.0(g)', 4, 'A', A, '6061-T6 aluminium alloy', 'extrusion; T6, T6510, T6511; ≤ 1.000, section ≤ 32 in2'),
    ('3.6.3.0(b)', 1, 'S', A, '6151-T6 aluminium alloy', 'die forging; T6; ≤ 4.000'),
    ('3.7.3.0(b)', 1, 'S', A, '7049-T7351 aluminium alloy', 'plate; T7351; 0.750-1.000'),
    ('3.7.4.0(b1)', 1, 'A', A, '7050-T7451 aluminium alloy', 'plate; T7451; 0.250-1.500'),
    ('3.7.6.0(b1)', 4, 'A', A, '7075-T6 aluminium alloy', 'sheet; T6, T62; 0.040-0.125'),
    ('3.7.6.0(b3)', 1, 'S', A, '7075-T73 aluminium alloy', 'sheet; T73; 0.040-0.249'),
    ('3.7.6.0(b4)', 1, 'S', A, '7075-T76 aluminium alloy', 'sheet; T76; 0.063-0.249'),
    ('3.7.6.0(g1)', 1, 'A', A, '7075-T6 aluminium alloy', 'extrusion; T6, T6510, T6511, T62; ≤ 0.249, section ≤ 20 in2'),
    ('3.7.7.0(b1)', 1, 'A', A, '7150-T6151 aluminium alloy', 'plate; T6151; 0.750-1.000'),
    ('3.7.8.0(b)', 1, 'S', A, '7175-T66 aluminium alloy', 'die forging; T66; ≤ 3.000'),
    ('3.7.10.0(b)', 1, 'S', A, '7475-T61 aluminium alloy', 'sheet; T61; 0.040-0.249'),
    ('3.8.1.0(b)', 1, 'S', A, 'A201.0-T7 cast aluminium alloy', 'casting; T7; class 1'),
    ('3.9.1.0(b)', 1, 'S', A, '354.0-T6 cast aluminium alloy', 'casting; T6; class 1'),
    ('3.9.4.0(b)', 1, 'S', A, '356.0-T6 cast aluminium alloy', 'sand casting; T6, averages of at least four specimens; any'),
    ('3.9.5.0(b)', 1, 'S', A, 'A356.0-T6 cast aluminium alloy', 'casting; T6; class 1'),
    ('3.9.6.0(b)', 1, 'S', A, 'A357.0-T6 cast aluminium alloy', 'casting; T6; class 1'),
    ('4.2.1.0(b)', 1, 'S', M, 'AZ31B-O magnesium alloy', 'sheet; O; 0.016-0.060'),
    ('4.2.1.0(b)', 6, 'S', M, 'AZ31B-H24 magnesium alloy', 'sheet; H24; 0.016-0.062'),
    ('4.2.2.0(b)', 1, 'S', M, 'AZ61A-F magnesium alloy', 'extruded bar, rod and shapes; F; ≤ 0.249'),
    ('4.2.3.0(b)', 1, 'S', M, 'ZK60A-F magnesium alloy', 'extruded rod, bar and shapes; F; section < 2.000 in2'),
    ('4.3.1.0(b)', 1, 'S', M, 'AM100A-T6 cast magnesium alloy', 'investment casting; T6; any'),
    ('4.3.2.0(b)', 1, 'S', M, 'AZ91C-T6 cast magnesium alloy', 'sand casting; T6; any'),
    ('4.3.2.0(c)', 1, 'S', M, 'AZ91E-T6 cast magnesium alloy', 'sand casting; T6; any'),
    ('4.3.3.0(b)', 2, 'S', M, 'AZ92A-T6 cast magnesium alloy', 'sand casting; T6; any'),
    ('4.3.4.0(b)', 1, 'S', M, 'EZ33A-T5 cast magnesium alloy', 'sand casting; T5; any'),
    ('4.3.5.0(b)', 1, 'S', M, 'QE22A-T6 cast magnesium alloy', 'sand casting; T6; any'),
    ('4.3.6.0(b)', 1, 'S', M, 'ZE41A-T5 cast magnesium alloy', 'sand casting; T5; any'),
    ('5.2.1.0(b)', 1, 'S', T, 'Titanium, commercially pure, CP-4', 'sheet, strip and plate; annealed; ≤ 1.000'),
    ('5.2.1.0(b)', 4, 'S', T, 'Titanium, commercially pure, CP-1', 'sheet, strip and plate; annealed; ≤ 1.000'),
    ('5.3.1.0(b)', 2, 'A', T, 'Ti-5Al-2.5Sn', 'sheet; annealed; 0.015-0.079'),
    ('5.3.2.0(b1)', 1, 'S', T, 'Ti-8Al-1Mo-1V', 'sheet; single annealed; ≤ 0.1875'),
    ('5.3.3.0(b)', 1, 'A', T, 'Ti-6Al-2Sn-4Zr-2Mo', 'sheet; duplex annealed; ≤ 0.046'),
    ('5.4.1.0(b)', 1, 'A', T, 'Ti-6Al-4V', 'sheet; annealed; ≤ 0.1875'),
    ('5.4.1.0(b)', 7, 'S', T, 'Ti-6Al-4V', 'sheet, strip and plate; solution treated and aged; ≤ 0.1875'),
    ('5.4.1.0(c1)', 1, 'S', T, 'Ti-6Al-4V', 'bar; annealed; < 0.500'),
    ('5.4.1.0(g)', 1, 'A', T, 'Ti-6Al-4V', 'casting; annealed; ≤ 1.000'),
    ('5.4.2.0(b)', 3, 'S', T, 'Ti-6Al-6V-2Sn', 'sheet, strip and plate; annealed; 0.1875-0.500'),
    ('5.5.1.0(b)', 3, 'S', T, 'Ti-13V-11Cr-3Al', 'sheet, strip and plate; solution treated and aged; ≤ 4.000'),
    ('5.5.2.0(b)', 1, 'S', T, 'Ti-15V-3Cr-3Sn-3Al', 'sheet; solution treated and aged; ≤ 0.125'),
    ('5.5.3.0(b)', 1, 'S', T, 'Ti-10V-2Fe-3Al', 'die forging; solution treated and aged; < 1.000'),
    ('6.2.1.0(b)', 1, 'S', H, 'A-286 iron-nickel alloy', 'sheet, strip and plate; solution treated and aged; > 0.004'),
    ('6.2.2.0(b)', 1, 'S', H, 'N-155 iron alloy', 'sheet; solution treated; ≤ 0.187'),
    ('6.3.1.0(b)', 3, 'A', H, 'Hastelloy X', 'sheet; solution treated; 0.020-0.100'),
    ('6.3.2.0(b)', 1, 'S', H, 'Inconel 600', 'sheet, strip and plate; annealed; 0.020-2.000'),
    ('6.3.3.0(b)', 1, 'A', H, 'Inconel 625', 'sheet; annealed; ≤ 0.062'),
    ('6.3.4.0(b)', 1, 'S', H, 'Inconel 706', 'sheet, strip and plate; heat treated to AMS 5605; ≤ 0.187'),
    ('6.3.5.0(b)', 1, 'A', H, 'Inconel 718', 'sheet; solution treated and aged; 0.010-0.187'),
    ('6.3.6.0(b)', 3, 'S', H, 'Inconel X-750', 'sheet; annealed and aged; 0.010-0.187'),
    ('6.3.7.0(b)', 2, 'A', H, 'René 41', 'sheet; solution treated and aged; 0.021-0.187'),
    ('6.3.8.0(b)', 2, 'S', H, 'Waspaloy', 'sheet, strip and plate; solution, stabilisation and precipitation heat treated; > 0.020'),
    ('6.3.9.0(b)', 1, 'A', H, 'Haynes 230', 'sheet; annealed at 1232 °C; ≤ 0.125'),
    ('6.4.1.0(b)', 1, 'A', H, 'L-605 cobalt alloy', 'sheet; solution treated; 0.010-0.187'),
    ('6.4.2.0(b)', 2, 'S', H, 'HS 188 cobalt alloy', 'sheet; solution treated; 0.020-0.187'),
    ('7.2.1.0(b)', 1, 'S', O, 'Beryllium', 'bar, rod, tubing and machined shapes; hot pressed; any'),
    ('7.2.1.0(c)', 1, 'S', O, 'Beryllium', 'sheet; stress relieved; 0.020-0.250'),
    ('7.3.1.0(c)', 1, 'S', O, 'Manganese bronze C86500', 'casting; as cast; any'),
    ('7.3.1.0(d)', 1, 'S', O, 'Manganese bronze C86300', 'casting; as cast; any'),
    ('7.3.2.0(d)', 1, 'S', O, 'Copper beryllium C17200', 'rod and bar; TF00; ≤ 1.500'),
    ('7.4.1.0(c)', 1, 'S', O, 'MP35N', 'bar; solution treated and cold drawn; ≤ 1.000'),
    ('7.4.2.0(c)', 1, 'S', O, 'MP159', 'bar; solution treated, cold drawn and aged; ≤ 0.500'),
]

STRENGTHS = ["Ftu", "Fty", "Fcy", "Fsu", "Fbru", "Fbry"]
NUMBER = re.compile(r"^\.{3}$|^\d+(\.\d+)?$")


def alloy_table(page):
    """{(property, direction): [(place across the page, value)]} and the columns, by the row that says "Basis"."""
    basis, strengths, moduli, now, out = None, 0, 0, "", {}
    for row in rows_of(words(MIL, page)):
        row = [w for w in row if not re.fullmatch(r"\.{1,2}|\.{4,}", w[4])]
        while len(row) > 1 and re.match(r"^\d(-\d+)?$", row[0][4]):  # the page number of a page printed sideways
            row = row[1:]
        s = " ".join(w[4] for w in row)
        if basis is None:
            if "Basis" in s.split()[:2]:
                basis = [((w[0] + w[2]) / 2, w[4]) for w in row if w[4] in ("A", "B", "S")]
            continue
        new = True
        if re.match(r"^F\b", s) and "ksi" in s and strengths < 6:
            now, strengths = STRENGTHS[strengths], strengths + 1
        elif re.match(r"^E\b", s) and "ksi" in s:
            now, moduli = ["E", "Ec", "", ""][moduli], moduli + 1
        elif re.match(r"^G\b", s):
            now = "G"
        elif moduli and re.match(r"^(µ|μ|\)) ", s):
            now = "mu"
        elif re.search(r"lb\.?/in", s):
            now = "density"
        elif re.match(r"^(e|RA|C|K|Į|Physical|Mechanical|a|b)\b", s):
            now = ""
        else:
            new = False
        grain = re.match(r"^(L|LT|ST|T)\b", s)
        if now and (new or grain or now == "density"):
            left = basis[0][0] - (8 if now in ("E", "G", "mu", "density") else 18 if len(basis) > 1 else 60)
            found = [((w[0] + w[2]) / 2, w[4]) for w in row if NUMBER.match(w[4]) and (w[0] + w[2]) / 2 > left]
            out.setdefault((now, grain[1] if grain else ""), []).extend(found)
    assert strengths == 6, page
    return basis, out


def alloys():
    pages = layout(MIL).split("\f")
    groups = {}
    for name, column, basis, group, alloy, form in PICKS:
        page = next(i for i, p in enumerate(pages, 1) if re.search("Table " + re.escape(name) + r"\.\s*Design Mech", p))
        columns, found = alloy_table(page)
        place, letter = columns[column - 1]
        assert letter == basis, (name, alloy)

        def at(prop, grain):
            row = found.get((prop, grain))
            return min(row, key=lambda x: abs(x[0] - place))[1].replace("...", "-") if row else "-"

        # Along the grain (L) where the table gives that, else across it (LT or T); castings have one value.
        grain = next(g for g in ("L", "LT", "T", "") if at("Ftu", g) != "-")
        cells = [at(p, grain) for p in STRENGTHS[:3]] + [at("Fsu", "") if at("Fsu", "") != "-" else at("Fsu", grain)]
        cells += [OVERRIDE.get((name, column, p)) or (at(p, "") if at(p, "") != "-" else at(p, grain)) for p in ("E", "G", "mu", "density")]
        groups.setdefault(group, []).append([alloy, *form.split("; "), basis, grain or "-", name, str(page), *cells])
    write("mil-hdbk-5j", "Department of Defense Handbook MIL-HDBK-5J, Metallic Materials and Elements for Aerospace Vehicle Structures (31 January 2003).", MIL,
          "alloy | form | condition | thickness or diameter (in) | basis | grain direction | table | page of the PDF | Ftu | Fty | Fcy | Fsu (ksi) | E | G (1000 ksi) | Poisson's ratio | density (lb/in3)",
          "the other columns of each table, bearing strengths, elongation, the modulus in compression.", [("chapters 2 to 7", g, r) for g, r in groups.items()])


# Where one table has moduli for sheet and for plate, the nearest printed value belongs to the wrong one: (table, column, property).
# The density of H1025 is not printed, only that of its neighbours, and that of René 41 stands a line below its label.
OVERRIDE = {("3.2.3.0(b1)", 6, "E"): "10.7", ("2.6.9.0(b)", 3, "density"): "-", ("6.3.7.0(b)", 2, "density"): "0.298"}

if __name__ == "__main__":
    us_woods()
    imported_woods()
    ratios("wood-stiffness-ratios", r"Table 5–1\. Elastic", 5, "name | ET/EL | ER/EL | GLR/EL | GLT/EL | GRT/EL", "table 5–1.")
    ratios("wood-poisson", r"Table 5–2\. Poisson", 6, "name | LR | LT | RT | TR | RL | TL", "table 5–2.")
    conductivity()
    heat_capacity()
    alloys()
