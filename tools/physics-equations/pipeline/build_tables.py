"""Builds the property tables (data/tables/*.json) from the source files of the books and programs that print them.

    python3 -I pipeline/build_tables.py <folder that holds the sources>

The folder holds one clone per source, each at the version named in SOURCES (the script checks). No value is typed in
here: every number is read from the source file, or, for three printed reports that exist only as scans, from the copies
in pipeline/scans/, which were made by hand and checked (VERIFICATION.md). pipeline/copy_handbooks.py makes those of two handbooks that are PDFs. What is written here is which table to read, what each column means and,
under FLAGS, which printed values are not offered to the calculators and why.

A value is stored as text that keeps the digits the source prints: "2.70e3", a range "0.5..0.7", "<1e-13", ">100",
"~50..500", or null where the source gives none. Only a power of ten in a column's heading is worked into it, and the
conversions listed under CONVERT.
"""
import json, re, subprocess, sys
import xml.etree.ElementTree as ET
from decimal import Decimal
from pathlib import Path

C, M = "{http://cnx.rice.edu/cnxml}", "{http://www.w3.org/1998/Math/MathML}"
L, MD = "{http://cnx.rice.edu/collxml}", "{http://cnx.rice.edu/mdml}"

# reference id: (folder, version, book file for the section numbers)
SOURCES = {
    "openstax-up1": ("osbooks-university-physics-bundle", "12ebc76", "university-physics-volume-1"),
    "openstax-up2": ("osbooks-university-physics-bundle", "12ebc76", "university-physics-volume-2"),
    "openstax-up3": ("osbooks-university-physics-bundle", "12ebc76", "university-physics-volume-3"),
    "openstax-cp": ("osbooks-college-physics-bundle", "66fcef2", "college-physics-2e"),
    "openstax-chem": ("osbooks-chemistry-bundle", "78b742a", "chemistry-2e"),
    "openstax-astro": ("osbooks-astronomy", "dff6acf", "astronomy-2e"),
    "epanet": ("EPANET2.2", "d25bc94", None),
    "vt-strength": ("StrengthBook", "d1c11ae", None),
    "hapsira": ("hapsira", "5d25e62", None),
}
ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else sys.exit(__doc__)
OUT = Path(__file__).resolve().parent.parent / "data" / "tables"


def git(ref, *args):
    return subprocess.run(["git", "-C", str(ROOT / SOURCES[ref][0]), *args], check=True, capture_output=True, text=True).stdout


for _ref, (_dir, _version, _) in SOURCES.items():
    head = git(_ref, "rev-parse", "HEAD").strip()
    if not head.startswith(_version):
        sys.exit(f"{_dir} is at {head[:7]}, not {_version}")

# ---------------------------------------------------------------- reading


PLAIN = {"entry", "title", "caption", "emphasis", "sup", "sub", "link", "term", "math", "mrow", "mtext", "mn", "mi", "mo", "mstyle", "semantics", "span", "list", "item", "para"}


def text(e):
    """The text of an element, with ^{…} and _{…} for raised and lowered parts. Footnotes and pictures are left out."""
    tag, kids = e.tag.split("}")[1], list(e)
    if tag in ("footnote", "media"):
        return ""
    if tag == "msup":
        a, b = map(text, kids)
        return a.strip() + "^{" + b.strip() + "}"
    if tag == "msub":
        a, b = map(text, kids)
        return a.strip() + "_{" + b.strip() + "}"
    if tag == "mfrac":
        a, b = map(text, kids)
        return "(" + a.strip() + ")/(" + b.strip() + ")"
    if tag == "msubsup":
        a, b, c = map(text, kids)
        return a.strip() + "_{" + b.strip() + "}^{" + c.strip() + "}"
    if tag == "mfenced":
        return "(" + "".join(map(text, kids)) + ")"
    if tag in ("mspace", "newline"):
        return " "
    if tag not in PLAIN:
        raise SystemExit(f"cannot read <{tag}>")
    s = (e.text or "") + "".join(text(k) + (k.tail or "") for k in kids)
    return "^{" + s + "}" if tag == "sup" else "_{" + s + "}" if tag == "sub" else s


def clean(s):
    return re.sub(r"\s+", " ", s.replace("\u00ad", "")).strip()


def book_sections(ref):
    """module id: "14.1", "Appendix G"… in the order of the book."""
    folder, _, book = SOURCES[ref]
    out, chapter, appendix = {}, 0, 0
    title = lambda m: clean(ET.parse(ROOT / folder / "modules" / m / "index.cnxml").getroot().findtext(C + "title") or "")

    def walk(e):
        nonlocal chapter, appendix
        for k in e:
            if k.tag == L + "content":
                walk(k)
            elif k.tag == L + "module" and chapter:
                m = k.get("document")
                out[m] = ("Appendix " + chr(65 + appendix), title(m))
                appendix += 1
            elif k.tag == L + "subcollection":
                if k.find(L + "content/" + L + "subcollection") is not None:
                    walk(k)
                    continue
                chapter += 1
                for i, m in enumerate(k.iter(L + "module")):
                    out[m.get("document")] = (f"Section {chapter}.{i}", title(m.get("document")))

    walk(ET.parse(ROOT / folder / "collections" / f"{book}.collection.xml").getroot())
    return out


SECTIONS = {ref: book_sections(ref) for ref, s in SOURCES.items() if s[2]}


def cnxml(ref, address):
    """Rows of a table as lists of cells. A cell spanning rows is repeated in each; a row that is one spanning cell is a heading."""
    module, table_id = address.split("#")
    root = ET.parse(ROOT / SOURCES[ref][0] / "modules" / module / "index.cnxml").getroot()
    table = next(t for t in root.iter(C + "table") if t.get("id") == table_id)
    rows = []
    for group in table.iter(C + "tgroup"):
        names = {c.get("colname"): i for i, c in enumerate(group.findall(C + "colspec"))}
        width, held = int(group.get("cols")), {}
        for row in group.iter(C + "row"):
            cells, i = [None] * width, 0
            for col, (left, value) in list(held.items()):
                cells[col] = value
                held[col] = (left - 1, value)
                if left == 1:
                    del held[col]
            for entry in row.findall(C + "entry"):
                start = names.get(entry.get("namest") or entry.get("colname"), None)
                while i < width and cells[i] is not None:
                    i += 1
                at = start if start is not None and entry.get("namest") else i
                end = names.get(entry.get("nameend"), at)
                value = clean(text(entry))
                for col in range(at, end + 1):
                    cells[col] = value if col == at else ""
                    if entry.get("morerows") and int(entry.get("morerows")):
                        held[col] = (int(entry.get("morerows")), cells[col])
                i = end + 1
            rows.append([c or "" for c in cells])
    heading = clean(" ".join(text(x) for x in table if x.tag == C + "title")) or (rows[0][0] if not any(rows[0][1:]) else "")
    return rows, re.sub(r"\^\{\[?\d\]?\}$", "", heading)


NUM = r"(?:[-+]?\d[\d,]*(?:\.\d*)?(?:×10\^\{[-+]?\d+\})?|[-+]?10\^\{[-+]?\d+\})"


def number(s):
    s = s.replace(",", "").replace("+", "")
    m = re.fullmatch(r"(-?[\d.]*)(?:×)?(?:10\^\{(-?\d+)\})?", s)
    if re.fullmatch(r"-?10\^\{-?\d+\}", s):
        return Decimal(("-1e" if s[0] == "-" else "1e") + re.search(r"\{(.*)\}", s)[1])
    return Decimal(m[1].rstrip(".") + ("e" + m[2] if m[2] else ""))


def show(d):
    """Digits as printed, as a mantissa and exponent where the plain form would hide or add zeros."""
    sign, digits, exp = d.as_tuple()
    size = len(digits) + exp - 1
    if -4 <= size <= 5 and exp <= 0:
        return format(d, "f")
    if exp > 0 and size <= 5:
        return format(d, "f")
    m = "".join(map(str, digits))
    return ("-" if sign else "") + m[0] + ("." + m[1:] if len(m) > 1 else "") + (f"e{size}" if size else "")


class NotNumber(Exception):
    pass


def value(s, scale=0, factor=None):
    """One printed cell as stored text (see the top of the file)."""
    t = re.sub(r"[−–‑]", "-", s)
    t = re.sub(r"\s+", "", t).replace("·10", "×10").replace("\\-", "-")
    if t in ("", "-", "—", "*"):
        return None
    t = re.sub(r"^ca\.?", "~", re.sub(r"to|--", "-", t))
    mark = ""
    if t[0] in "<>~≈":
        mark, t = t[0].replace("≈", "~"), t[1:]

    def out(d):
        if factor:
            d = (d * factor).normalize()
            d = Decimal(f"{d:.2e}")
        return show(d.scaleb(scale))

    if re.fullmatch(NUM, t):
        return mark + out(number(t))
    m = re.fullmatch(rf"\(({NUM})-({NUM})\)×10\^\{{(-?\d+)\}}", t)
    if m:
        lo, hi = number(m[1]).scaleb(int(m[3])), number(m[2]).scaleb(int(m[3]))
    else:
        m = re.fullmatch(rf"({NUM})-({NUM})", t)
        if not m:
            raise NotNumber(s)
        lo, hi = number(m[1]), number(m[2])
    lo, hi = sorted((lo, hi))
    return f"{mark}{out(lo)}..{out(hi)}"


# ---------------------------------------------------------------- names

SPELLING = {"Aluminum": "Aluminium", "aluminum": "aluminium", "Cesium": "Caesium", "cesium": "caesium", "Vapor": "Vapour", "vapor": "vapour",
            "Hemoglobin": "Haemoglobin", "Glycerine": "Glycerin", "Gasoline": "Petrol (gasoline)", "gasoline": "petrol (gasoline)", "Aluminun": "Aluminium", "Anodized": "Anodised", "Aluminized": "Aluminised",
            "Fiberglass": "Fibreglass"}

# Labels that mean the same material, so that one choice can fill several inputs. Left: the label cut down by key().
SAME = {
    "ethyl-alcohol": "ethanol", "liquid-water": "water", "water-fresh": "water", "hydrogen-gas": "hydrogen", "oxygen-gas": "oxygen", "nitrogen-gas": "nitrogen",
    "dry-air": "air", "whole-blood": "blood", "blood-whole": "blood", "water-vapour": "steam", "glass-crown": "crown-glass", "glass-flint": "flint-glass",
    "quartz-fused": "fused-quartz", "oil-olive": "olive-oil", "teflontm": "teflon", "glass-pyrex": "pyrex-glass", "quartz-crystalline": "quartz-crystal",
    "h_2-o": "water", "oxygen-liquid": "liquid-oxygen", "sea-water": "sea-water", "silicon-pure": "silicon", "germanium-pure": "germanium", "carbon-pure": "carbon",
    "n_2": "nitrogen", "o_2": "oxygen", "h_2": "hydrogen", "co_2": "carbon-dioxide", "co": "carbon-monoxide", "he": "helium", "ne": "neon", "ar": "argon",
    "hg": "mercury", "f_2": "fluorine", "c-diamond": "diamond", "h_2o": "water", "h_2s": "hydrogen-sulfide", "n_2o": "nitrous-oxide", "ccl_4": "carbon-tetrachloride", "carbon-diamond": "diamond", "polystyrene-foam": "polystyrene-foam",
    "si": "silicon", "ge": "germanium", "na": "sodium", "al": "aluminium", "pb": "lead", "zn": "zinc", "fe": "iron", "cu": "copper", "ag": "silver", "au": "gold", "pt": "platinum",
    "ba": "barium", "ga": "gallium", "in": "indium", "sn": "tin", "nb": "niobium", "th": "thorium", "iron-or-steel": "steel iron", "iron-steel": "steel iron", "steel-iron": "steel iron",
}


SHORT = {
    "Approximate Elastic Moduli for Selected Materials": "Elastic moduli",
    "Elastic Moduli": "Elastic moduli, a second source",
    "Densities of Some Common Substances": "Densities",
    "Densities of Water": "Density of water, ice and steam",
    "Specific Heats of Common Substances at 25 °C and 1 bar": "Specific heats, a second source",
    "Thermal Conductivities of Common Substances": "Thermal conductivity",
    "Thermal Expansion Coefficients": "Thermal expansion",
    "Heats of Fusion and Vaporization": "Melting, boiling and latent heat",
    "Critical Temperatures and Pressures for Various Substances": "Critical points",
    "Triple Point Temperatures and Pressures": "Triple points",
    "Coefficients of Viscosity of Various Fluids": "Viscosity",
    "Viscosities of Common Substances at 25 °C": "Viscosity, a second source",
    "Surface Tension of Some Liquids": "Surface tension",
    "Surface Tensions of Common Substances at 25 °C": "Surface tension, a second source",
    "Contact Angles of Some Substances": "Contact angles",
    "Diffusion Constants for Various Molecules": "Diffusion constants",
    "Water Density at Different Temperatures": "Density of water",
    "Water Vapour Pressure at Different Temperatures": "Vapour pressure of water",
    "Vapour Pressure of Water at Various Temperatures": "Vapour pressure of water, a second source",
    "Water Kw and pKw at Different Temperatures": "Ion product of water",
    "C_V/R for Various Monatomic, Diatomic, and Triatomic Gases": "Molar heat capacity at constant volume, divided by the gas constant",
    "Values of van der Waals Constants for Some Common Gases": "Van der Waals constants",
    "Speed of Sound in Various Media": "Speed of sound",
    "The Ultrasound Properties of Various Media, Including Soft Tissue Found in the Body": "Ultrasound: body tissues and other media",
    "Resistivities and Conductivities of Various Materials at 20 °C": "Resistivity and conductivity",
    "Representative Values of Dielectric Constants and Dielectric Strengths of Various Materials at Room Temperature": "Dielectric constant and strength",
    "Magnetic Susceptibilities": "Magnetic susceptibility",
    "Superconductor Critical Temperatures": "Superconductors",
    "Critical Temperature and Critical Magnetic Field at T=0 K for Various Superconductors": "Superconductors, a second source",
    "Index of Refraction in Various Media": "Refractive index for yellow light",
    "Index of Refraction n in Selected Media at Various Wavelengths": "Refractive index by colour",
    "Typical Values of the Work Function for Some Common Metals": "Work function",
    "Conduction Electron Densities and Fermi Energies for Some Metals": "Free electrons and Fermi energy",
    "Energy Gap for Various Materials at 300 K": "Energy gap",
    "Bond Length": "Bonds: energy and length",
    "Approximate Coefficients of Static and Kinetic Friction": "Friction",
    "Typical Values of Drag Coefficient C": "Drag coefficients",
    "Physical Data for the Major Planets": "Planets: size and gravity",
    "Physical Data for Well-Studied Dwarf Planets": "Dwarf planets: size and gravity",
    "Orbital Data for the Major Planets": "Planets: orbits",
    "Orbital Data for Well-Studied Dwarf Planets": "Dwarf planets: orbits",
    "Standard Thermodynamic Properties for Selected Substances": "Standard enthalpy, Gibbs energy and entropy",
    "Ionization Constants of Weak Bases": "Ionisation constants of weak bases",
    "Solubility Products": "Solubility products",
    "Boiling Point Elevation and Freezing Point Depression Constants for Several Solvents": "Solvents: boiling and freezing",
}


def british(s):
    return s if "Petrol (" in s or "petrol (" in s else re.sub(r"\b(" + "|".join(SPELLING) + r")\b", lambda m: SPELLING[m[1]], s)


def key(label):
    s = british(label).lower().replace("®", "").replace("™", "")
    s = re.sub(r"\s*\((?:α|β)\)", "", s)
    s = re.sub(r"\((?!pure|pyrex|stainless|motor|heavy|corn|olive|diamond)[^)]*\)", " ", s)
    s = re.sub(r"\s+at .*$", "", s)
    s = re.sub(r"[_^]\{([^}]*)\}", r"_\1", s)
    s = re.sub(r"[^a-z0-9_]+", "-", s).strip("-")
    return SAME.get(s, s)


def sheet(ref, where, title, first, columns, rows, cond="", notes=()):
    """rows: (label, group, condition, [cells]); columns: (property, unit) or (property, unit, name)."""
    out = []
    for label, group, condition, cells, *more in rows:
        name = british(label)
        row = {"k": more[0] if more else key(label), "l": name[0].upper() + name[1:], "v": cells}
        if group:
            row["g"] = re.sub(r"(\d)°C", r"\1 °C", british(group[0].upper() + group[1:]))
        if condition:
            row["c"] = condition
        out.append(row)
    s = {"ref": ref, "where": where, "title": SHORT.get(title, title), "first": first,
         "cols": [{"p": c[0], "u": c[1], **({"n": c[2]} if len(c) > 2 else {})} for c in columns], "rows": out}
    if cond:
        s["cond"] = cond
    if notes:
        s["notes"] = list(notes)
    return s


def split_condition(label):
    """"Water (0°C)", "Water at 0ºC", "Ice (average, −50 °C to 0 °C)": the name and the condition."""
    label = label.replace("º", "°")
    m = re.search(r"\s*\(([^()]*(?:°C|\d K|1 atm)[^()]*)\)$", label) or re.search(r"\s+at ([−–-]?\d+ ?°C)$", label)
    if not m:
        return label, ""
    return label[: m.start()].strip(" ,"), re.sub(r"(\d)°", r"\1 °", m[1])


def book(ref, address, first, columns, *, skip=1, pick=None, cond="", notes=(), title=None, label=0, blocks=None, group="", row=None, condition=None, where=None):
    """A table of an OpenStax book. columns: (column, property, unit, power of ten[, name]). blocks: the same table printed side by side."""
    rows, heading = cnxml(ref, address)
    if not any(rows[0][1:]):
        rows = rows[1:] if not blocks else rows
    out = []
    for lab, cols, grp in blocks or [(label, columns, group)]:
        g = grp
        for r in rows[skip:]:
            name = r[lab]
            if name and not any(r[1:]) and not blocks:
                g = re.sub(r"\^\{\[\d\]\}|\[\d\]", "", name)
                continue
            if pick and not pick(r, g):
                continue
            if row:
                r = row(list(r))
                name = r[lab]
            if not name:
                continue
            name = re.sub(r"\^\{\[\d\]\}", "", name).replace("_{2}^{1}", "½").replace("^{TM}", "™")
            name, c = split_condition(name)
            if condition is not None:
                c = condition(r) or c
            cells = []
            for col in cols:
                try:
                    cells.append(value(re.sub(r"\^\{\[\d\]\}", "", r[col[0]]), col[3]))
                except NotNumber as e:
                    raise SystemExit(f"{ref} {address}: cannot read {e!s} for {name}")
            out.append((name, g, c, cells))
    cols = columns or blocks[0][1]
    section, name = SECTIONS[ref][address.split("#")[0]]
    heading = title or heading
    place = f"{section}, table “{heading}”" if heading else f"{section}, “{name}”"
    return sheet(ref, where or place, british(heading or name), first, [(c[1], c[2], *c[4:]) for c in cols], out, cond, notes)


# ---------------------------------------------------------------- the sheets, table by table

UP1, UP2, UP3, CP, CH, AS = "openstax-up1", "openstax-up2", "openstax-up3", "openstax-cp", "openstax-chem", "openstax-astro"


def vt_materials():
    s = git("vt-strength", "show", "HEAD:Appendix C.qmd").split("## SI Units")[1]
    lines = [[c.strip() for c in l.strip("|").split("|")] for l in s.splitlines() if l.startswith("| ")]
    head, body = lines[0], lines[1:]
    want = ["Material", "Density (kg/m^3^)", "Elastic Modulus (GPa)", "Shear Modulus (GPa)", "Poisson's Ratio", "Coefficient of Thermal Expansion (10^-6^ / °C)",
            "Yield Strength (Tens.) (MPa)", "Yield Strength (Comp.) (MPa)", "Ultimate Strength (Tens.) (MPa)", "Ultimate Strength (Comp.) (MPa)"]
    assert head == want, head
    rows = []
    for r in body:
        name = r[0].replace("**", "")
        rows.append((name, "", "", [value(c, -6 if i == 4 else 0) for i, c in enumerate(r[1:])], "vt-" + re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")))
    return sheet("vt-strength", "Appendix C, “Material Properties”, SI units", "Engineering materials", "Material",
                 [("density", "kg/m^3"), ("youngs-modulus", "GPa"), ("shear-modulus", "GPa"), ("poissons-ratio", ""), ("linear-expansion", "1/K"), ("yield-tension", "MPa"),
                  ("yield-compression", "MPa"), ("ultimate-tension", "MPa"), ("ultimate-compression", "MPa")], rows,
                 notes=["The book does not say where these values come from."])


def rst_table(ref, path, label):
    s = git(ref, "show", f"HEAD:{path}").split(f".. _{label}:")[1]
    rows, cur = [], None
    for l in s.splitlines():
        t = l.strip()
        if t.startswith("+"):
            if cur:
                rows.append([clean(" ".join(c)) for c in cur])
            cur = None
        elif t.startswith("|"):
            cells = [c.strip() for c in t.strip("|").split("|")]
            cur = cur or [[] for _ in cells]
            for a, b in zip(cur, cells):
                a.append(b)
        elif rows and t.startswith(".."):
            break
    return rows


FT = Decimal("304.8")  # millimetres in a foot, exact


def epanet_roughness():
    rows = rst_table("epanet", "User_Manual/docs/3_network_model.rst", "table-roughness_coeff")
    assert "times" not in rows[0][2] and "10^{-3}" in rows[0][2], rows[0]
    return sheet("epanet", "Section 3.1, table “Roughness Coefficients for New Pipe”", "Roughness of new pipes", "Pipe material",
                 [("absolute-roughness", "mm"), ("manning-roughness", ""), ("hazen-williams", "")],
                 [(r[0], "", "", [value(r[2], -3, FT), value(r[3]), value(r[1])], "pipe-" + key(r[0])) for r in rows[1:]],
                 notes=["The manual prints the absolute roughness in thousandths of a foot; it is converted here and rounded to three figures.",
                        "The manual warns that a pipe's roughness can change considerably with age."])


def epanet_losses():
    rows = rst_table("epanet", "User_Manual/docs/3_network_model.rst", "table-minor_loss_coeff")
    return sheet("epanet", "Section 3.1, table “Minor Loss Coefficients for Selected Fittings”", "Losses in fittings", "Fitting", [("loss-coefficient", "")],
                 [(r[0], "", "", [value(r[1])], "fitting-" + key(r[0])) for r in rows[1:]])


def hapsira_bodies():
    s = git("hapsira", "show", "HEAD:src/hapsira/constants/general.py")
    got = {m[1]: (m[2], m[3]) for m in re.finditer(r'(\w+) = Constant\(\s*"\w+",\s*"[^"]*",\s*([^,]+),\s*"([^"]*)"', s)}
    rows = []
    for b in ["sun", "mercury", "venus", "earth", "moon", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"]:
        gm, unit = got["GM_" + b]
        assert unit == "m3 / (s2)"
        mean, equator = got.get("R_mean_" + b), got["R_" + b]
        rows.append((b.capitalize(), "", "", [show(Decimal(gm)), show(Decimal(mean[0]).scaleb(-3)) if mean else None, show(Decimal(equator[0]).scaleb(-3))]))
    return sheet("hapsira", "File src/hapsira/constants/general.py, which cites the IAU 2009 system of constants, the reports of the IAU working group on coordinates and, for the Moon, a paper of 2013", "Gravitational parameter and radius", "Body",
                 [("gravitational-parameter", "m^3/s^2"), ("mean-radius", "km"), ("equatorial-radius", "km")], rows,
                 notes=["For Jupiter and Neptune the gravitational parameter is that of the planet with its moons, as the program's file says."])


def chem_densities():
    rows, _ = cnxml(CH, "m68674#fs-idm45639696")
    out = []
    for i, (g, scale) in enumerate([("Solids", 3), ("Liquids", 3), ("Gases", 0)]):
        assert rows[1][i].startswith(g), rows[1]
        for r in rows[2:]:
            m = re.fullmatch(r"(.*?) ([\d.–]+) (g/cm\^\{3\}|g/L)", r[i])
            assert m and (m[3] == "g/L") == (g == "Gases"), r
            name, c = split_condition(m[1])
            out.append((name[0].upper() + name[1:], g, c or ("25 °C, 1 atm" if g == "Gases" else ""), [value(m[2], scale)]))
    return sheet(CH, "Section 1.4, table “Densities of Common Substances”", "Densities, a second source", "Substance", [("density", "kg/m^3")], out)


def viscosities():
    t = book(UP1, "m58359#fs-id1170959763405", "Fluid", [(2, "viscosity", "Pa*s", -3)], condition=lambda r: r[1] + " °C")
    return t


def specific_heats():
    def cells(r):
        m = re.fullmatch(r"([\d.]+) \(([\d.]+)\)", r[1])
        return [r[0], "", m[1], m[2]] if m else [r[0], r[1], "", ""]

    a = "m58387#fs-id1170903900728"
    rows, _ = cnxml(UP2, a)
    out, g = [], "Solids"
    for r in rows[2:]:
        if not any(r[1:]):
            g = re.sub(r"\^\{.*", "", r[0])
            continue
        n, c = split_condition(r[0])
        out.append((n, g, ("100 °C, 1 atm" if n == "Steam" else c) or ("" if g != "Gases" else "20 °C, 1 atm"), [value(x) for x in cells(r)[1:]]))
    return sheet(UP2, "Section 1.4, table “Specific Heats of Various Substances”", "Specific heats", "Substance",
                 [("specific-heat", "J/kg/K"), ("specific-heat-cv", "J/kg/K"), ("specific-heat-cp", "J/kg/K")], out, "25 °C, except as noted",
                 ["The book also prints these values in kcal/(kg·°C)."])


def emissivities():
    """The book has no table of emissivities, only values in its text."""
    root = ET.parse(ROOT / SOURCES[UP2][0] / "modules/m58389/index.cnxml").getroot()
    s = clean(" ".join("".join(p.itertext()) for p in root.iter(C + "para")))
    out = []
    for label, cond, pattern in [("Blackbody", "", r"“blackbody” radiator would have an e=([\d.]+)"), ("Human skin", "infrared", r"Skin .{0,90} having an emissivity of ([\d.]+) in the infrared"),
                                 ("Carbon black, as in printer toner", "", r"carbon black .{0,60} has an emissivity of (about [\d.]+)"),
                                 ("Earth, on average", "", r"temperature of Earth is its emissivity .{0,30} it is (about [\d.]+)"),
                                 ("Tungsten light bulb filament", "", r"tungsten light bulb filaments have an e of (about [\d.]+)")]:
        m = re.search(pattern, s)
        assert m, label
        out.append((label, "", cond, [value(m[1].replace("about ", "~").rstrip("."))]))
    return sheet(UP2, "Section 1.6, in the text under “Radiation”", "Emissivity", "Surface", [("emissivity", "")], out,
                 notes=["This is not a table in the book: the values are given one by one in its text."])


def scan(name):
    """A hand-made copy of the tables of a scanned report: (page, group, cells)."""
    page, group = "", ""
    for line in (Path(__file__).resolve().parent / "scans" / f"{name}.txt").read_text(encoding="utf-8").splitlines():
        if line.startswith("## "):
            page, group = line[3:].split(": ")
        elif line and not line.startswith("#"):
            yield page, group, [c.strip() for c in line.split("|")]


def surface_key(name):
    """No table gives other properties of these very surfaces, so none is paired with a plain material."""
    return "surface-" + re.sub(r"[^a-z0-9]+", "-", british(name).lower()).strip("-")


def coatings():
    out = []
    for page, group, (name, cond, absorptance, emittance) in scan("nasa-rp-1121"):
        name += ", vapour-deposited" if page == "12" else ""
        out.append((name, group, cond, [value(emittance), value(absorptance)], surface_key(name)))
    return sheet("nasa-rp-1121", "Tables on pages 7 to 12, 15 and 16", "Emissivity of paints, coatings, metals and films", "Surface",
                 [("emissivity", "", "normal"), ("solar-absorptance", "")], out, "300 K",
                 ["Measured at NASA's Goddard Space Flight Center on samples of materials for spacecraft. The report says that thickness, preparation and make can change both values greatly, so take them as examples of a kind of surface. It gives them as averages with a tolerance of about ±0.02. Vapour-deposited coatings are on glass unless their name says otherwise.",
                  "The emissivity is the normal one: for heat that leaves at right angles to the surface. The equations for radiated power need the average over all directions, the hemispherical one. The report converts one into the other with factors that it does not print.",
                  "The maker's figure for the accuracy of the instrument is ±0.02 for surfaces that are grey (alike at all wavelengths) and ±0.04 for most others.",
                  "Solar absorptance is the share of sunlight that the surface takes in. ESH means equivalent Sun hours of ultraviolet light. One mil is a thousandth of an inch, 0.0254 mm.",
                  "Not copied: the report's tables of solar cells and of composite coatings."])


def hot_surfaces():
    celsius = {"600 F to 2000 F": "316 °C to 1093 °C, hemispherical", "800 F to 2000 F": "427 °C to 1093 °C, normal"}
    for f, c in celsius.items():
        for a, b in zip(re.findall(r"(\d+) F", f), re.findall(r"(\d+) °C", c)):
            assert round((int(a) - 32) / 1.8) == int(b)
    out = []
    for _, _, (name, cond, emissivity, kind) in scan("nasa-memo-1-20-59l"):
        assert celsius[cond].endswith(kind)
        out.append((name, "", celsius[cond], [value(emissivity.replace(" to ", "-"))], surface_key(name)))
    return sheet("nasa-memo-1-20-59l", "Summary on page 1 and conclusions on page 9", "Emissivity of hot oxidised metals and ceramics", "Surface", [("emissivity", "")], out,
                 notes=["The report prints temperatures in °F: 600, 800 and 2000. For alumina and zirconia the higher emissivity belongs to the lower temperature. For the metals the report gives the ends of the range; how the value changes with temperature is in its figures only.",
                        "The metals were oxidised in air at 2000 °F until the value no longer changed. Clean metal has a much lower emissivity."])


GPD_FT2 = Decimal("0.003785411784") / Decimal("0.09290304")  # US gallons per day through a square foot, in metres per day; exact


def ground():
    def speed(s):
        v = value(s)
        return show(Decimal(f"{Decimal(v) * GPD_FT2:.1e}")) if v else None

    out = []
    for _, group, (name, vertical, horizontal, repacked, weight, porosity, porosity_repacked) in scan("usgs-wsp-1839d"):
        out.append((name, group, "", [speed(vertical), speed(horizontal), speed(repacked), value(weight, 3), value(porosity, -2), value(porosity_repacked, -2)], "ground-" + key(name)))
    k = "hydraulic-conductivity"
    return sheet("usgs-wsp-1839d", "Table 12, “Summary of the arithmetic mean of properties for all rock types”", "Soils and rocks", "Material",
                 [(k, "m/d", "vertical"), (k, "m/d", "horizontal"), (k, "m/d", "repacked"),
                  ("dry-density", "kg/m^3"), ("porosity", "", "undisturbed"), ("porosity", "", "repacked")], out, "water at 60 °F (16 °C)",
                 ["Averages of laboratory samples, and single samples differ greatly. For repacked medium sand, about 76 % of the samples lay between 100 and 1000 gallons per day per square foot (4 to 41 m/d) around a mean of 300 (12 m/d). The samples show the material between the cracks. The report warns that they need not stand for a whole formation, whose joints and fractures can carry much more water.",
                  "The report prints permeability in US gallons per day per square foot. It is converted here (1 is 0.0407 m/d) and rounded to two figures. Porosity is printed in per cent.",
                  "Undisturbed: a core that keeps its natural structure; the vertical and horizontal values are for such cores. Repacked: loose material packed again in the laboratory. Repacked and undisturbed values come from different samples, so they cannot be compared directly.",
                  "Coarse gravel comes out below fine gravel here. The report says that most gravel holds much fine material, which fills the spaces."])


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def printed(s, scale, decimals):
    """A number that the handbook rounded to a fixed place: "8,100" MPa, rounded to hundreds, is 8.1 GPa and "5,000" kPa is 5.0 MPa."""
    if s in ("—", "-"):
        return None
    d = Decimal(s.replace(",", "")).scaleb(scale)
    kept = d.quantize(Decimal(1).scaleb(-decimals))
    return format(kept if kept == d else d.normalize(), "f")  # a few are printed with a figure more


WOOD, FPL = "fpl-wood-5", "fpl-wood-4"
CLEAR = "Averages for small pieces of clear, straight-grained wood. Knots, sloping grain and long loading make real timber weaker, so these values are not for choosing the size of a beam or post."
GREEN = "Green is the state of freshly cut wood. Moisture is counted against the dry weight."
GRAVITY = "Specific gravity is the oven-dry weight for the volume at the moisture given, against water. It is not the density: wood at 12 % moisture weighs 1.12 times as much, so a specific gravity of 0.50 is 560 kg/m³."
WOOD_E = "The modulus was measured by bending a beam, which gives a little less than the true value. The handbook says to add 10 % to correct for that."


def us_woods():
    out = []
    for _, group, (name, moisture, gravity, rupture, elastic, _, _, along, across, shear, tension, _) in scan("wood-us"):
        out.append((name, group, moisture.replace("12 %", "12 % moisture"), [printed(elastic, -3, 1), printed(rupture, -3, 0), printed(along, -3, 1), printed(across, -3, 1), printed(shear, -3, 1), printed(tension, -3, 1), value(gravity)], "wood-" + slug(name)))
    return sheet(WOOD, "Table 5–3a, “Strength properties of some commercially important woods grown in the United States (metric)”", "Woods grown in the United States", "Wood",
                 [("youngs-modulus", "GPa", "along the grain"), ("modulus-of-rupture", "MPa"), ("ultimate-compression", "MPa", "along the grain"), ("proportional-limit-compression", "MPa", "across the grain"),
                  ("ultimate-shear", "MPa", "along the grain"), ("ultimate-tension", "MPa", "across the grain"), ("specific-gravity", "")], out,
                 notes=[CLEAR, WOOD_E, GREEN, GRAVITY,
                        "Coast Douglas-fir grows in Oregon and Washington west of the top of the Cascade Mountains. The handbook also defines the three interior regions.",
                        "The handbook prints this table a second time in US units. The two differ by 1 to 4 % for five of the values here: the compression strength along the grain of dry butternut and dry western hemlock, the shear strength of dry western hemlock, the modulus of dry white spruce and the specific gravity of green western white pine. For dry western white pine the other table has a specific gravity of 0.38. That seems more likely than 0.35, because wood shrinks as it dries.",
                        "The handbook also gives impact bending, work to maximum load and side hardness, and a table of woods grown in Canada."])


def imported_woods():
    origins = {"AF": "Africa", "AM": "America", "AS": "Asia"}
    out = []
    for _, _, (name, moisture, gravity, rupture, elastic, _, along, shear, _, origin) in scan("wood-imported"):
        cells = [printed(elastic, -3, 1), printed(rupture, -3, 1), printed(along, -3, 1), printed(shear, -3, 1), value(gravity)]
        if any(cells):
            out.append((name, origins[origin], moisture if moisture == "green" else moisture + " moisture", cells, "wood-" + slug(name)))
    return sheet(WOOD, "Table 5–5a, “Mechanical properties of some woods imported into the United States other than Canadian imports (metric)”", "Imported woods", "Wood",
                 [("youngs-modulus", "GPa", "along the grain"), ("modulus-of-rupture", "MPa"), ("ultimate-compression", "MPa", "along the grain"), ("ultimate-shear", "MPa", "along the grain"), ("specific-gravity", "")], out,
                 notes=[CLEAR, "The handbook took these values from the world's literature and did not measure them itself. Some were adjusted to 12 % moisture.", GREEN, GRAVITY, "The groups are the continents that the handbook names as the origin.",
                        "The handbook also gives work to maximum load and side hardness."])


def wood_ratios():
    p = "stiffness-ratio"
    return sheet(WOOD, "Table 5–1, “Elastic ratios for various species at approximately 12% moisture content”", "Stiffness of wood across the grain, against its stiffness along the grain", "Wood",
                 [(p, "", "E_T/E_L"), (p, "", "E_R/E_L"), (p, "", "G_LR/E_L"), (p, "", "G_LT/E_L"), (p, "", "G_RT/E_L")],
                 [(n, g, "", [value(c) for c in cells], "wood-ratio-" + slug(n)) for _, g, (n, *cells) in scan("wood-stiffness-ratios")], "about 12 % moisture",
                 ["Wood has three directions: L along the grain, R from the middle of the trunk outwards, and T along the growth rings. E is Young's modulus and G the shear modulus. E_T/E_L = 0.05 means that the wood is twenty times stiffer along the grain than along the rings.",
                  "To use a ratio, multiply it by the Young's modulus along the grain, with 10 % added to the values of the two tables above, as the handbook says.",
                  "The handbook warns that these ratios vary within and between species, and with moisture and specific gravity."])


def wood_poisson():
    p = "poissons-ratio-wood"
    return sheet(WOOD, "Table 5–2, “Poisson’s ratios for various species at approximately 12% moisture content”", "Poisson's ratios of wood", "Wood", [(p, "", d) for d in ("LR", "LT", "RT", "TR", "RL", "TL")],
                 [(n, g, "", [value(c) for c in cells], "wood-ratio-" + slug(n)) for _, g, (n, *cells) in scan("wood-poisson")], "about 12 % moisture",
                 ["The first letter is the direction of the load and the second the direction of the sideways change: L along the grain, R outwards from the middle of the trunk, T along the growth rings. RL and TL are very small and, the handbook says, less precisely known.",
                  "The calculators do not offer these values, because their equations are for materials that are alike in all directions."])


def wood_conductivity():
    k = "thermal-conductivity"
    return sheet(FPL, "Table 4–7, “Thermal conductivity of selected hardwoods and softwoods”", "Thermal conductivity of wood", "Wood", [(k, "W/m/K", "oven-dry"), (k, "W/m/K", "12 % moisture"), ("specific-gravity", "")],
                 [(n, g, "", [value(dry), value(moist), value(gravity)], "wood-heat-" + slug(n)) for _, g, (n, gravity, dry, moist) in scan("wood-conductivity")], "across the grain",
                 ["The handbook worked these out from each wood's specific gravity with one formula, and says that the real value can differ by as much as 20 %. The specific gravities here are not averages for each kind of wood.",
                  "Along the grain the conductivity is 1.5 to 2.8 times as large, on average about 1.8 times."])


def wood_heat_capacity():
    c = "specific-heat-cp"
    return sheet(FPL, "Table 4–8, “Heat capacity of solid wood at selected temperatures and moisture contents”", "Specific heat of wood", "Temperature", [(c, "J/kg/K", n) for n in ("oven-dry", "5 % moisture", "12 % moisture", "20 % moisture")],
                 [(f"Wood, {t} °C", "", f"{t} °C", [printed(x, 3, 0) for x in cells], "wood-any") for _, _, (t, *cells) in scan("wood-heat-capacity")],
                 notes=["The handbook says that the kind of wood and its density make practically no difference. It prints these values in kJ/(kg·K) with one decimal."])


KSI, LB_IN3 = Decimal("6.894757"), Decimal("27679.905")  # in MPa and in kg/m^3
GRAIN = {"L": "", "-": "", "LT": "across the grain", "T": "across the grain"}


def millimetres(s):
    """"≤ 0.188" inches: "up to 4.78 mm"."""
    mm = lambda x: show(Decimal(f"{Decimal(x) * Decimal('25.4'):.2e}"))
    if s == "class 1":
        return "strength class 1"
    if s in ("any", "footnote"):
        return ""
    if ", " in s:
        return ", ".join(map(millimetres, s.split(", ")))
    m = re.fullmatch(r"section ([≤<]) ([\d.]+) in2", s)
    if m:
        return f"section {'up to' if m[1] == '≤' else 'under'} {show(Decimal(f'{Decimal(m[2]) * Decimal("6.4516"):.2e}'))} cm²"
    m = re.fullmatch(r"([≤<>]) ([\d.]+)", s)
    if m:
        return {"≤": "up to ", "<": "under ", ">": "over "}[m[1]] + mm(m[2]) + " mm"
    lo, hi = s.split("-")
    return f"{mm(lo)} mm to {mm(hi)} mm"


def alloys():
    out = []
    for _, group, (name, form, condition, size, basis, grain, _, _, ftu, fty, fcy, fsu, e, g, nu, density) in scan("mil-hdbk-5j"):
        condition = re.sub(r"(\d+) ksi", lambda m: f"{Decimal(m[1]) * KSI:.0f} MPa", condition)
        cond = ", ".join(x for x in (form, condition, millimetres(size), GRAIN[grain], f"{basis}-basis") if x)
        stress = [value(x, 0, KSI) for x in (ftu, fty, fcy, fsu)]
        out.append((name, group, cond, [value(density, 0, LB_IN3), value(e, 0, KSI), value(g, 0, KSI), value(nu), stress[1], stress[2], stress[0], stress[3]], "mil-" + slug(name)))
    return sheet("mil-hdbk-5j", "Chapters 2 to 7, tables “Design Mechanical and Physical Properties”", "Aircraft alloys", "Alloy",
                 [("density", "kg/m^3"), ("youngs-modulus", "GPa"), ("shear-modulus", "GPa"), ("poissons-ratio", ""), ("yield-tension", "MPa"), ("yield-compression", "MPa"), ("ultimate-tension", "MPa"), ("ultimate-shear", "MPa")], out, "room temperature",
                 ["Not for designing aircraft or any other structure. The handbook was cancelled in 2006 and replaced by the Metallic Materials Properties Development and Standardization handbook (MMPDS), which is sold. Values may have changed since 2003.",
                  "The strengths are low values for design, not averages: most of the metal made is stronger. The one exception, cast 356.0-T6, says so in its row. A-basis: at least 99 % of all values are expected to be above it, with 95 % confidence. S-basis: the least that the specification allows. In a few rows marked A, some of the strengths are S-basis: in 7050-T7451, Ti-5Al-2.5Sn, Ti-6Al-2Sn-4Zr-2Mo, cast Ti-6Al-4V and René 41. The moduli, Poisson's ratio and density are typical values.",
                  "A choice from the handbook, which has about 200 such tables with many columns each. For each alloy, form and heat treatment it takes one size, mostly the thinnest sheet or bar with a full set of values. Thicker pieces are often weaker.",
                  "The strengths are along the grain, the direction in which the metal was rolled or drawn, unless the row says across. For castings and for the steels 4130, 8630, 4340, 300M and D6AC the handbook gives one value and no direction.",
                  "The handbook prints strengths and moduli in thousands of pounds per square inch, densities in pounds per cubic inch and sizes in inches. They are converted here and rounded to three figures.",
                  "The handbook also gives bearing strength, elongation, fatigue, how the strength falls with heat, and specific heat, conductivity and expansion. These were not copied."])


def water_transitions():
    rows, _ = cnxml(CH, "m68863#fs-idm404907328")
    rows = [r for r in rows if r[0] in ("melting", "boiling")]
    m = re.fullmatch(r"([\d.]+) \(([\d.]+) at 298 K\)", rows[1][2])
    out = [("Ice melting", "", "273.15 K", [value(rows[0][1]), value(rows[0][2]), None]), ("Water boiling", "", "373.15 K", [value(rows[1][1]), None, value(m[1])]),
           ("Water evaporating", "", "298 K", [None, None, value(m[2])])]
    return sheet(CH, "Appendix E, table “Standard Water Melting and Boiling Temperatures and Enthalpies of the Transitions”", "Melting and boiling of water, per mole", "Change",
                 [("transition-temperature", "K"), ("molar-enthalpy-fusion", "kJ/mol"), ("molar-enthalpy-vaporisation", "kJ/mol")],
                 [(*o, "water") for o in out])


def electrode_potentials():
    rows, _ = cnxml(CH, "m68870#fs-idm126797824")
    out = []
    for r in rows:
        if "⟶" not in r[0]:
            continue
        name = re.sub(r"\s*\+\s*", " + ", re.sub(r"\s*⟶\s*", " ⟶ ", r[0]))
        name = re.sub(r"\^\{([^}]*?)\s*\+\s*([^}]*?)\}", r"^{\1+\2}", name)
        out.append((name, "", "", [value(r[1])]))
    return sheet(CH, "Appendix L, table “Standard Electrode (Half-Cell) Potentials”", "Standard electrode potentials", "Half-reaction (reduction)", [("electrode-potential", "V")], out)


def acids():
    rows, _ = cnxml(CH, "m68866#fs-idp188411712")
    out, name, formula, step = [], "", "", 1
    for r in rows:
        if r[0] in ("Acid",) or not any(r[1:]):
            continue
        k = next((c for c in r if re.search(r"10\^\{", c)), None)
        if not k:
            raise SystemExit(f"acid row {r}")
        if r[0] and r[0] != name:
            name, step, formula = r[0], 1, r[1]
        else:
            step += 1
        f = r[1] if r[1] and not re.search(r"10\^\{", r[1]) else formula
        out.append((name + (f", {f}" if f else ""), "", "" if step == 1 else {2: "second step", 3: "third step"}[step], [value(k)]))
    return out


def half_lives():
    """College Physics, Appendix B: only the first row of each isotope, which holds the half-life."""
    unit = {"y": "y", "min": "min", "d": "d", "h": "h"}
    rows, _ = cnxml(CP, "m42702#import-auto-id1923293")
    out = []
    for r in rows[1:]:
        if not r[1]:
            continue
        m = re.fullmatch(r"([\d.× ^{}]+?)\s*(y|min|d|h)", r[1])
        assert m, r
        iso = re.fullmatch(r"\^\{(\w+)\} (\w+)", r[0])
        out.append((r[0].replace("} ", "}"), re.sub(r"[ s]*$", "", r[2]), [value(m[1]), unit[m[2]]], iso[2] + "-" + iso[1]))
    return out


def chem_half_lives():
    unit = {"y": "y", "m": "min", "d": "d", "h": "h", "s": "s"}
    rows, _ = cnxml(CH, "m68871#fs-idp343615296")
    out = []
    for r in rows[2:] if not any(rows[0][1:]) else rows[1:]:
        for i in (0, 3):
            if not r[i]:
                continue
            m = re.fullmatch(r"(.+?) ?([ymdhs])", r[i + 1])
            assert m, r
            out.append((r[i], m[1], unit[m[2]], r[i + 2]))
    return out


def per_unit(ref, where, title, cond, rows, notes=()):
    """Half-lives run from fractions of a second to thousands of millions of years, so each row has its own unit."""
    out = []
    for label, decay, (v, unit), k in rows:
        out.append({"k": k, "l": label, "v": [v], "u": [unit], "c": decay})
    return {"ref": ref, "where": where, "title": title, "first": "Isotope", "cond": cond, "cols": [{"p": "half-life", "u": "y"}], "rows": out, **({"notes": list(notes)} if notes else {})}


def elements():
    rows, _ = cnxml(AS, "m60004#fs-id1172467931053")
    out = []
    for r in rows:
        if not re.fullmatch(r"\d+", r[2] or ""):
            continue
        m = re.fullmatch(r"\((\d+)\)", r[3])
        out.append((f"{r[0]} ({r[1]})", "", "", [r[2], None if m else value(r[3])], key(r[0])))
    return sheet(AS, "Appendix K, “The Chemical Elements”", "The chemical elements", "Element", [("atomic-number", ""), ("molar-mass", "g/mol")], out,
                 notes=["The book prints atomic weights, which are the same numbers as the molar masses in grams per mole.",
                        "Where no weight is well determined the book gives only the mass number of the most stable isotope in brackets; that is left out here (NA)."])


def solubility():
    return book(CH, "m68868#fs-idm454814336", "Substance", [(1, "solubility-product", "", 0)], cond="25 °C")


def ka_sheet():
    return sheet(CH, "Appendix H, table “Ionization Constants of Weak Acids”", "Ionisation constants of weak acids", "Acid", [("acid-constant", "")], acids(), "25 °C")


def kb_sheet():
    return book(CH, "m68867#fs-idp355782560", "Base", [(2, "base-constant", "", 0)], cond="25 °C")


def moons():
    rows, _ = cnxml(AS, "m59999#fs-id1172467109614")
    out, planet = [], ""
    for r in rows:
        if r[1] in ("", "Satellite Name"):
            continue
        planet = r[0] = r[0] or planet
        cells = [value(r[3], 3), value(re.sub(r"\s*\(R\).*", "", r[4])), value(r[5]), value(r[6], 20), value(r[7], 3)]
        out.append((r[1].strip("()"), re.sub(r" \(\d+\)", "", r[0]), "", cells))
    return sheet(AS, "Appendix G, table “Selected Moons of the Planets”", "Moons", "Moon",
                 [("orbit-radius", "km"), ("orbital-period", "d"), ("diameter", "km"), ("body-mass", "kg"), ("mean-density", "kg/m^3")], out,
                 notes=["Phoebe and Triton go round the opposite way to most moons (the book marks them R)."])


def planets():
    return [(1, "diameter", "km", 0), (3, "mass-earths", "", 0), (4, "mean-density", "kg/m^3", 3), (5, "rotation-period", "d", 0), (7, "gravity-earths", "", 0), (8, "escape-velocity", "km/s", 0)]


BONE = "Five times Young's modulus of the same bone. In a material alike in all directions it could not be larger at all; bone is not, but the value is doubtful."
FLAGS = {
    # (reference, title): {(key, property): why}
    (UP1, "Densities of Water"): {("steam", "density"): "About 280 times the value that the ideal gas law and the saturation table of College Physics 2e (598 g/m³ at 100 °C) give."},
    (UP1, "Coefficients of Viscosity of Various Fluids"): {("mercury", "viscosity"): "About 30 times less than the 1.526 mPa·s that Chemistry 2e prints for 25 °C."},
    (UP1, "Approximate Elastic Moduli for Selected Materials"): {("bone", "shear-modulus"): BONE, **{(k, "youngs-modulus"): f"College Physics 2e prints {v} GPa, ten times less, in a table that otherwise has nearly the same values." for k, v in (("silk", 6), ("spider-thread", 3), ("polystyrene", 3))}},
    (CP, "Elastic Moduli"): {("bone", "shear-modulus"): BONE},
    (UP2, "Superconductor Critical Temperatures"): {("cadmium", "critical-temperature-sc"): "Out of line with the other fifteen elements of the same type, and no second source was found for it.",
                                                    ("cadmium", "critical-field"): "More than forty times the largest of the other elements of the same type, and no second source was found for it.",
                                                    ("thorium", "critical-field"): "Volume 3 prints 0.00016 T, eighty times less."},
    (UP3, "Critical Temperature and Critical Magnetic Field at T=0 K for Various Superconductors"): {("thorium", "critical-field"): "Volume 2 prints 0.013 T, eighty times more."},
    (CH, "Standard Electrode (Half-Cell) Potentials"): {("nis-2e_-ni-s_2", "electrode-potential"): "The sign looks wrong: the book's own solubility products of nickel sulfide and its potential of Ni²⁺ give −0.8 V to −1.0 V."},
    (CH, "Standard Thermodynamic Properties for Selected Substances"): {
        ("hgso_4", "molar-entropy"): "Printed as 0.00, which no compound has at 25 °C.",
        ("if", "enthalpy-formation"): "A minus sign seems to be missing: with −95.65 the three numbers of this row fit together, and with 95.65 they do not.",
        **{(k, p): f"The three numbers of this row do not fit together: the first and last, with the entropies of the elements, give a Gibbs energy of {v} kJ/mol. At least one is misprinted."
           for k, v in (("al_2s_3", "−713"), ("al_2-_3", "−3104"), ("caco_3", "−1147"), ("caso_3-h_2o", "−1624")) for p in ("enthalpy-formation", "gibbs-formation", "molar-entropy")}},
    (CH, "Half-Lives for Several Radioactive Isotopes"): {("Pu-239 2", "half-life"): "The book lists plutonium-239 twice. Its other row, and College Physics 2e, give about 24 100 years."},
    ("mil-hdbk-5j", "Design Mechanical and Physical Properties"): {("mil-mp159", "poissons-ratio"): "The handbook gives this for the metal before it is cold drawn. It does not fit the two moduli in the same row, which give 0.56."},
    (UP2, "Resistivities and Conductivities of Various Materials at 20 °C"): {("carbon-impure", "electrical-conductivity"): "Does not fit the resistivity in the same row, of which it should be the reciprocal."},
}


def pages():
    dielectric_note = "The book gives no strength for the materials marked NA, and none for a vacuum, where it prints ∞."
    inf = lambda r: [c.replace("∞", "") for c in r]
    refr = [(i + 1, "refractive-index", "", 0, n) for i, n in enumerate(["660 nm (red)", "610 nm (orange)", "580 nm (yellow)", "550 nm (green)", "470 nm (blue)", "410 nm (violet)"])]

    def carbon(r):
        if r[0] == "Carbon":
            r[0] = "Carbon, impure"
        for x in ("Germanium", "Silicon"):
            if r[0] == x:
                r[0] = x + ", impure"
        return r

    yield "strength", "Strength and stiffness", "How far a material gives under load, and the stress it takes: Young's, bulk and shear modulus, Poisson's ratio, yield and ultimate strength.", [
        book(UP1, "m58342#fs-id1163713086230", "Material", [(1, "youngs-modulus", "GPa", 1), (2, "bulk-modulus", "GPa", 1), (3, "shear-modulus", "GPa", 1)]),
        vt_materials(),
        book(CP, "m42081#import-auto-id1165298671576", "Material", [(1, "youngs-modulus", "GPa", 0), (3, "bulk-modulus", "GPa", 0), (2, "shear-modulus", "GPa", 0)], title="Elastic Moduli",
             row=lambda r: [re.sub(r"^Bone – (\w+)$", r"Bone (\1)", r[0]), *r[1:]],
             notes=["The book calls these values approximate averages."]),
    ]
    yield "alloys", "Aircraft alloys", "Density, stiffness and design strength of steels and of aluminium, magnesium, titanium and nickel alloys used in aircraft.", [alloys()]
    yield "wood", "Wood", "Stiffness, strength, thermal conductivity and specific heat of nearly 200 kinds of wood, along and across the grain.", [
        us_woods(), imported_woods(), wood_ratios(), wood_poisson(), wood_conductivity(), wood_heat_capacity()]
    yield "density", "Density", "The mass of one cubic metre of solids, liquids and gases.", [
        book(UP1, "m58353#fs-id1170958649431", "Substance", None, skip=2,
             blocks=[(0, [(1, "density", "kg/m^3", 0)], "Solids"), (2, [(3, "density", "kg/m^3", 0)], "Liquids"), (4, [(5, "density", "kg/m^3", 0)], "Gases")],
             cond="0 °C; gases at 101.3 kPa", notes=["Polystyrene is not paired with the polystyrene of other tables: the book does not say whether this is the solid or the foam."]),
        book(UP1, "m58353#fs-id1170958993859", "Substance", [(1, "density", "kg/m^3", 0)]),
        chem_densities(),
    ]
    yield "heat", "Thermal properties", "Specific heat, thermal conductivity, thermal expansion and emissivity.", [
        specific_heats(),
        book(CH, "m68724#fs-idm68801008", "Substance", [(2, "specific-heat-cp", "J/kg/K", 3)], cond="25 °C, 1 bar",
             row=lambda r: [r[0][0].upper() + r[0][1:] + (" (at −10 °C)" if "at −10" in r[2] else ""), r[1], re.sub(r" \(at.*", "", r[2])], title="Specific Heats of Common Substances at 25 °C and 1 bar"),
        book(UP2, "m58389#fs-id1170903900728", "Substance", [(1, "thermal-conductivity", "W/m/K", 0)], cond="near 0 °C"),
        book(UP2, "m58386#fs-id1170902626134", "Material", [(1, "linear-expansion", "1/K", 0), (2, "volume-expansion", "1/K", 0)],
             notes=["For marble, College Physics 2e prints 7 × 10⁻⁶ and 2.1 × 10⁻⁵, almost three times as much. Its other values are the same as here."]),
        emissivities(),
        coatings(),
        hot_surfaces(),
    ]
    yield "phase-changes", "Melting, boiling and critical points", "The temperatures at which substances melt and boil, the heat that takes, and the critical and triple points.", [
        book(UP2, "m58388#fs-id1170903879019", "Substance", [(1, "melting-point", "degC", 0), (2, "latent-heat-fusion", "kJ/kg", 0), (4, "boiling-point", "degC", 0), (5, "latent-heat-vaporisation", "kJ/kg", 0)], skip=2,
             row=lambda r: [re.sub(r"\s*\([\d.]+ K\)|\^\{\[\d\]\}", "", c) for c in r], cond="1 atm", title="Heats of Fusion and Vaporization",
             notes=["For helium the book notes that it has no solid phase at atmospheric pressure: its melting point is for 2.5 MPa."] if "2.5" in HELIUM else ()),
        water_transitions(),
        book(UP2, "m58391#fs-id1172098283068", "Substance", [(1, "critical-temperature", "K", 0), (3, "critical-pressure", "MPa", -6)], skip=2),
        book(CP, "m42218#import-auto-id2387893", "Substance", [(1, "triple-temperature", "K", 0), (3, "triple-pressure", "Pa", 0)], skip=2),
    ]
    yield "liquids", "Viscosity, surface tension and diffusion", "How thick a fluid is, how strongly its surface pulls together, and how fast molecules spread through it.", [
        viscosities(),
        book(CH, "m68764#fs-idm123780960", "Substance", [(2, "viscosity", "Pa*s", -3)], cond="25 °C", row=lambda r: [r[0][0].upper() + r[0][1:], *r[1:]]),
        book(CP, "m42197#import-auto-id1816998", "Liquid", [(1, "surface-tension", "N/m", 0)], cond="20 °C, unless stated",
             row=lambda r: [re.sub(r"^(Gold|Oxygen|Helium) at", r"\1, liquid, at", r[0]), r[1]]),
        book(CH, "m68764#fs-idm139826368", "Substance", [(2, "surface-tension", "N/m", -3)], cond="25 °C", row=lambda r: [r[0][0].upper() + r[0][1:], *r[1:]]),
        book(CP, "m42197#import-auto-id3245851", "Surfaces", [(1, "contact-angle", "deg", 0)], row=lambda r: [r[0], re.sub("[º° ]", "", r[1])]),
        book(CP, "m42212#import-auto-id1412690", "Molecule and medium", [(2, "diffusion-coefficient", "m^2/s", 0)], cond="20 °C, 1 atm", row=lambda r: [f"{r[0]} in {r[1].lower()}", r[1], r[2]]),
    ]
    yield "water", "Water by temperature", "Density, vapour pressure and ion product of water from 0 °C to 100 °C.", [
        temperatures(CH, "m68863#fs-idm240880336", "Water Density at Different Temperatures", "Appendix E", ("density", "kg/m^3"), 1, 3),
        temperatures(CH, "m68863#fs-idm352250464", "Water Vapor Pressure at Different Temperatures", "Appendix E", ("vapour-pressure", "Pa"), 2, 0),
        temperatures(UP2, "m58392#fs-id1172099688905", "Vapor Pressure of Water at Various Temperatures", "Section 2.2", ("vapour-pressure", "Pa"), 1, 0),
        temperatures(CH, "m68863#fs-idm245013232", "Water Kw and pKw at Different Temperatures", "Appendix E", ("water-ion-product", ""), 1, -14),
    ]
    yield "gases", "Gases", "Molar heat capacities and van der Waals constants.", [
        book(UP2, "m58393#fs-id1172100673759", "Gas", [(1, "cv-over-r", "", 0)], cond="25 °C, 1 atm", title="C_V/R for Various Monatomic, Diatomic, and Triatomic Gases"),
        gas_types(),
        book(CH, "m68759#fs-idm15100464", "Gas", [(1, "van-der-waals-a", "L^2*atm/mol^2", 0), (2, "van-der-waals-b", "L/mol", 0)]),
    ]
    yield "sound", "Sound and ultrasound", "How fast sound travels, and the acoustic impedance of materials in the body.", [
        book(UP1, "m58376#fs-id1165038173568", "Medium", [(1, "sound-speed", "m/s", 0)]),
        book(CP, "m42298#import-auto-id2672118", "Medium", [(1, "density", "kg/m^3", 0), (2, "sound-speed", "m/s", 0), (3, "acoustic-impedance", "kg/m^2/s", 0)]),
    ]
    yield "electrical", "Conductors and insulators", "Resistivity and conductivity, how they change with temperature, and dielectric constant and strength.", [
        book(UP2, "m58731#fs-id1170904007386", "Material", [(2, "resistivity", "ohm*m", 0), (1, "electrical-conductivity", "S/m", 0), (3, "resistivity-temperature-coefficient", "1/K", 0)], cond="20 °C", row=carbon,
             notes=["For semiconductors the values depend strongly on the impurities; the book prints one row for the pure material and one for the impure."]),
        book(UP2, "m58452#fs-id1167131158809", "Material", [(1, "dielectric-constant", "", 0), (2, "dielectric-strength", "MV/m", 0)], row=inf, cond="room temperature", notes=[dielectric_note]),
    ]
    yield "magnetic", "Magnetic materials and superconductors", "Magnetic susceptibility, and the temperature and field at which superconductors stop superconducting.", [
        book(UP2, "m58467#fs-id1166168213796", "Material", None, blocks=[(0, [(1, "magnetic-susceptibility", "", 0)], "Paramagnetic"), (2, [(3, "magnetic-susceptibility", "", 0)], "Diamagnetic")], cond="room temperature, except as noted"),
        superconductors(),
        book(UP3, "m58602#fs-id1172101922736", "Material", [(1, "critical-temperature-sc", "K", 0), (2, "critical-field", "T", 0)]),
    ]
    yield "light", "Refractive index", "How much materials slow light down, for yellow light and by colour.", [
        book(UP3, "m58505#fs-id1172100491857", "Medium", [(1, "refractive-index", "", 0)], cond="589 nm"),
        book(UP3, "m58512#fs-id1172102138232", "Medium", refr),
    ]
    yield "electrons", "Electrons in metals and semiconductors", "Work function, Fermi energy, density of free electrons, and energy gaps.", [
        book(UP3, "m58762#fs-id1163709723864", "Metal", [(1, "work-function", "eV", 0)]),
        book(UP3, "m58596#fs-id1172100781360", "Element", [(1, "electron-density", "1/m^3", 28), (2, "fermi-energy", "eV", 0)]),
        book(UP3, "m58599#fs-id1172099415754", "Material", [(1, "band-gap", "eV", 0)], cond="300 K"),
        book(UP3, "m58592#fs-id1172098302120", "Molecule", [(1, "dissociation-energy", "eV", 0), (2, "bond-length", "nm", 0)]),
    ]
    yield "friction", "Friction and drag", "Coefficients of friction between surfaces, and drag coefficients of shapes and cars.", [
        book(UP1, "m58304#fs-id1165037150049", "Surfaces", [(1, "static-friction", "", 0), (2, "kinetic-friction", "", 0)], notes=["The book calls these values approximate."]),
        book(UP1, "m58306#fs-id1165035723394", "Object", [(1, "drag-coefficient", "", 0)]),
    ]
    yield "pipes", "Pipes and fittings", "Roughness of pipe walls and the losses in valves and bends.", [epanet_roughness(), epanet_losses()]
    yield "ground", "Soils and rocks", "How fast water seeps through soils and rocks, their density when dry, and the share of their volume that is pores.", [ground()]
    yield "planets", "Planets and moons", "Sizes, masses, densities and orbits in the solar system.", [
        hapsira_bodies(),
        book(AS, "m59998#fs-id1172466962670", "Planet", planets()),
        book(AS, "m59998#fs-id1172466968568", "Dwarf planet", planets()),
        book(AS, "m59998#fs-id1172467173621", "Planet", [(1, "semi-major-axis", "au", 0), (2, "semi-major-axis", "km", 6), (3, "orbital-period", "y", 0), (5, "orbital-speed", "km/s", 0), (6, "eccentricity", "", 0), (7, "orbit-inclination", "deg", 0)]),
        book(AS, "m59998#fs-id1172466799190", "Dwarf planet", [(1, "semi-major-axis", "au", 0), (2, "semi-major-axis", "km", 6), (3, "orbital-period", "y", 0), (4, "orbital-speed", "km/s", 0), (5, "eccentricity", "", 0), (6, "orbit-inclination", "deg", 0)]),
        moons(),
    ]
    yield "elements", "Chemical elements", "Atomic number and molar mass of the elements.", [elements()]
    yield "thermochemistry", "Heat and entropy of formation", "Standard enthalpy and Gibbs energy of formation, and standard entropy, of about 400 substances.", [
        book(CH, "m68865#fs-idp78188768", "Substance", [(1, "enthalpy-formation", "kJ/mol", 0), (2, "gibbs-formation", "kJ/mol", 0), (3, "molar-entropy", "J/mol/K", 0)]),
    ]
    yield "solutions", "Acids, bases, salts and solvents", "Ionisation constants, solubility products, and how much a solute shifts the boiling and freezing points.", [
        ka_sheet(), kb_sheet(), solubility(),
        book(CH, "m68783#fs-idm37127680", "Solvent", [(1, "boiling-point", "degC", 0), (2, "boiling-elevation", "K*kg/mol", 0), (3, "melting-point", "degC", 0), (4, "freezing-depression", "K*kg/mol", 0)], cond="1 atm",
             row=lambda r: [r[0][0].upper() + r[0][1:], *r[1:]]),
    ]
    yield "electrode-potentials", "Electrode potentials", "The voltage of each half-reaction against the standard hydrogen electrode.", [electrode_potentials()]
    yield "half-lives", "Half-lives", "How long it takes for half of a radioactive isotope to decay.", [
        per_unit(CP, "Appendix B, table “Selected Radioactive Isotopes”", "Selected radioactive isotopes", "", half_lives(), ["The book also lists the energies of the radiation given off."]),
        chem_isotopes(),
    ]


def temperatures(ref, address, title, where, prop, col, scale):
    rows, _ = cnxml(ref, address)
    out = []
    for r in rows:
        if not re.fullmatch(r"\d+", r[0]):
            continue
        v = re.sub(r" \(density maximum\)", "", r[col])
        out.append((f"Water, {r[0]} °C", "", f"{r[0]} °C", [value(v, scale)], "water"))
    return sheet(ref, f"{where}, table “{title}”", british(title), "Temperature", [prop], out)


def gas_types():
    rows, _ = cnxml(UP2, "m58400#fs-id1172100537645")
    rows = [r for r in rows if r[0].endswith("atomic")]
    out = [(r[0], "", "", [value(r[1].split("=")[1]), value(r[2].split("=")[1])], "ideal-" + r[0].lower()) for r in rows]
    return sheet(UP2, "Section 3.5, table “Molar Heat Capacities of Dilute Ideal Gases at Room Temperature”", "Molar heat capacities by type of molecule", "Type of molecule",
                 [("molar-cp", "J/mol/K"), ("molar-cv", "J/mol/K")], out, "room temperature")


def superconductors():
    def row(r):
        r[0] = re.sub("nitrite", "nitride", r[0]) if r[1] == "NbN" else r[0]
        r[0] = r[0] or r[1]
        m = re.fullmatch(r"\(α\) ([\d.]+) − \(β\) ([\d.]+)", r[2])
        if m:
            r[0], r[2] = r[0] + " (α)", m[1]
            r.append(m[2])
        return r

    s = book(UP2, "m58735#fs-id1170903044999", "Material", [(2, "critical-temperature-sc", "K", 0), (3, "critical-field", "T", 0)], row=row,
             notes=["For lanthanum, mercury and uranium the book also prints the critical temperature of a second (β) form: 6.30 K, 3.95 K and 1.80 K.", "The book misprints niobium nitride as “niobium-nitrite”."])
    return s


def chem_isotopes():
    rows = []
    for label, v, unit, decay in chem_half_lives():
        m = re.fullmatch(r"_\{(\d+)\}\^\{(\w+)\}([A-Z][a-z]?)", label.replace(" ", ""))
        rows.append((f"^{{{m[2]}}}{m[3]}", decay.strip("()"), [value(v), unit], f"{m[3]}-{m[2]}"))
    return per_unit(CH, "Appendix M, table “Half-Lives for Several Radioactive Isotopes”", "Radioactive isotopes, a second source", "", rows)


HELIUM = " ".join(clean(text(x)) for x in ET.parse(ROOT / SOURCES[UP2][0] / "modules/m58388/index.cnxml").getroot().iter(C + "caption"))

LIQUID = {**{s: {"acetone", "ethanol", "glycerin", "mercury", "water"} for s in ("strength-1", "strength-3")}, "density-2": {"water", "sea-water"}}
# Names that the source plainly misprints: (sheet, printed name): the name. NOTES says so on the page.
NAMES = {("elements-1", "Thallium (TI)"): "Thallium (Tl)", ("solutions-3", "CaSO4·2H_{2}O"): "CaSO_{4}·2H_{2}O"}
CHARGES = [("Ag(S_{2}O_{3})_{2}]^{3+}", "Ag(S_{2}O_{3})_{2}]^{3−}"), ("Ce^{3} ", "Ce^{3+} "), ("Cr^{3} ", "Cr^{3+} "), ("Pu^{3} ", "Pu^{3+} "), ("Zr^{4} ", "Zr^{4+} "), ("Zn(OH)_{4}]^{2} ", "Zn(OH)_{4}]^{2−} ")]
# What else a reader of the page should know about a sheet, beyond the notes given where it is read.
NOTES = {
    "heat-1": ["The book says that its values for solids and liquids are at constant volume."],
    "strength-2": ["The book's own table in US units differs from this one by more than 4 % for the ultimate strength of malleable cast iron and high-strength concrete, the yield strength of copper C83400 and the expansion of copper C86100."],
    "magnetic-2": ["The book also gives each material's type (I or II)."],
    "electrons-3": ["All of these except diamond are semiconductors, the book says."],
    "planets-2": ["The book also gives the tilt of each planet's equator."],
    "planets-3": ["The book calls the measurement of Eris's turning time quite uncertain."],
    "planets-6": ["The book also names who found each moon, and when."],
    "elements-1": ["The book also gives the share of each element in the universe. It prints the symbol of thallium as TI."],
    "electrode-potentials-1": ["The signs of six charges that the book prints wrongly or leaves out are put right here: in [Ag(S₂O₃)₂]³⁻, Ce³⁺, Cr³⁺, Pu³⁺, [Zn(OH)₄]²⁻ and Zr⁴⁺."],
    "thermochemistry-1": ["The book prints two rows for Hg²⁺. The second fits Hg₂²⁺: the potential of that ion in the same book, 0.7973 V, gives 153.9 kJ/mol."],
}
OWN_KEY = {("density-1", "polystyrene"): "polystyrene-solid-or-foam"}  # so that no other table's row is taken for the same material
STATE = {"strength-1": "s", "strength-2": "s", "strength-3": "s", "density-2": "", "heat-3": "", "water-1": "l", "alloys-1": "s", **{f"wood-{i}": "s" for i in range(1, 7)}}


def state(s, row):
    """s, l or g where the source's grouping, or the substance itself, says which: a look-up for a liquid then leaves out the solids."""
    if row["k"] in LIQUID.get(s["id"], ()):
        return "l"
    if row["k"] in ("steam", "ice"):
        return "g" if row["k"] == "steam" else "s"
    g = row.get("g", "")
    return "s" if g.startswith("Solid") else "l" if g.startswith("Liquid") else "g" if g.startswith("Gas") else STATE.get(s["id"], "")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    index = []
    used = set()
    for pid, title, plain, sheets in pages():
        for i, s in enumerate(sheets):
            s["id"] = f"{pid}-{i + 1}"
            raw = s["where"].split("“")[-1].rstrip("”")
            for (r, t), flags in FLAGS.items():
                if r == s["ref"] and raw == t:
                    for (k, p), why in flags.items():
                        col = next(j for j, c in enumerate(s["cols"]) if c["p"] == p)
                        name, _, nth = k.partition(" ")  # "Pu-239 2": the second row of that name
                        hit = [x for x in s["rows"] if x["k"] == name and x["v"][col]]
                        assert len(hit) >= int(nth or 1), (r, t, k, p)
                        hit[int(nth or 1) - 1].setdefault("f", {})[str(col)] = why
                        used.add((r, t, k, p))
            if s["id"] in NOTES:
                s["notes"] = [*s.get("notes", []), *NOTES[s["id"]]]
            for row in s["rows"]:
                row["l"] = NAMES.get((s["id"], row["l"]), row["l"]).replace("} ^{", "}^{")
                if s["id"] == "electrode-potentials-1":
                    for wrong, right in CHARGES:
                        row["l"] = f"{row['l']} ".replace(wrong, right).rstrip()
                row["k"] = OWN_KEY.get((s["id"], row["k"]), row["k"])
                if state(s, row):
                    row["s"] = state(s, row)
        (OUT / f"{pid}.json").write_text(json.dumps({"id": pid, "title": title, "plain": plain, "sheets": sheets}, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
        index.append({"id": pid, "title": title, "plain": plain, "rows": sum(len(s["rows"]) for s in sheets), "props": sorted({c["p"] for s in sheets for c in s["cols"]})})
    want = {(r, t, k, p) for (r, t), f in FLAGS.items() for k, p in f}
    assert want == used, want - used
    (OUT / "index.json").write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    for p in index:
        print(f"{p['rows']:5} rows  {p['id']}")
    print(sum(p["rows"] for p in index), "rows in", len(index), "tables")
