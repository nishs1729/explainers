#!/usr/bin/env python3
"""Make assets/penguins.js, assets/digits.js and assets/digits32.js, the
datasets for the data-science pages.

    python3 tools/dsdata.py path/to/penguins.csv path/to/optdigits.tes [path/to/optdigits-orig.windep]

penguins.csv: the Palmer penguins (Gorman, Williams & Fraser 2014), CC0, from
  https://raw.githubusercontent.com/allisonhorst/palmerpenguins/main/inst/extdata/penguins.csv
optdigits.tes: the test set of the UCI "Optical Recognition of Handwritten
  Digits" data (Alpaydin & Kaynak 1998), CC BY 4.0, from
  https://archive.ics.uci.edu/ml/machine-learning-databases/optdigits/optdigits.tes
  1,797 images of 8 × 8 blocks, each 0–16 (the number of ink pixels in a 4 × 4 block).
optdigits-orig.windep: the same 1,797 digits as the original 32 × 32 black-and-white
  bitmaps, in the same order (uncompress optdigits-orig.windep.Z from the UCI zip,
  https://archive.ics.uci.edu/static/public/80/optical+recognition+of+handwritten+digits.zip).
  Only the first 300 are kept, for the random-projection widget on page 43.
"""
import base64, csv, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SPECIES = {"Adelie": "A", "Chinstrap": "C", "Gentoo": "G"}
ISLANDS = {"Biscoe": "B", "Dream": "D", "Torgersen": "T"}
ALPHA = "0123456789abcdefg"   # one character per digit-block value 0..16


def penguins(path):
    rows = []
    for r in csv.DictReader(open(path, newline="")):
        f = lambda k: "-" if r[k] == "NA" else r[k]
        rows.append(" ".join([SPECIES[r["species"]], ISLANDS[r["island"]], f("bill_length_mm"), f("bill_depth_mm"),
                              f("flipper_length_mm"), f("body_mass_g"), {"male": "m", "female": "f"}.get(r["sex"], "-"), r["year"]]))
    if len(rows) != 344:
        sys.exit(f"dsdata.py: expected 344 penguins, got {len(rows)}")
    out = ROOT / "assets" / "penguins.js"
    out.write_text(
        "/*\n"
        " * The Palmer penguins: 344 penguins from three islands near Palmer Station,\n"
        " * Antarctica, 2007–2009. K. B. Gorman, T. D. Williams & W. R. Fraser (2014),\n"
        " * PLoS ONE 9(3): e90081; the palmerpenguins package (Horst, Hill & Gorman), CC0.\n"
        " * Rows: species island bill_length_mm bill_depth_mm flipper_length_mm body_mass_g\n"
        " * sex year ('-' = missing). Made by tools/dsdata.py.\n"
        " */\n"
        "(function () {\n"
        "  'use strict';\n"
        f"  const RAW = '{'|'.join(rows)}';\n"
        "  const SP = {A: 'Adelie', C: 'Chinstrap', G: 'Gentoo'}, IS = {B: 'Biscoe', D: 'Dream', T: 'Torgersen'};\n"
        "  const num = s => s === '-' ? null : +s;\n"
        "  const ALL = RAW.split('|').map(r => { const a = r.split(' ');\n"
        "    return {species: SP[a[0]], island: IS[a[1]], bill: num(a[2]), depth: num(a[3]), flipper: num(a[4]), mass: num(a[5]),\n"
        "      sex: a[6] === 'm' ? 'male' : a[6] === 'f' ? 'female' : null, year: +a[7]}; });\n"
        "  const XP = window.XP = window.XP || {};\n"
        "  XP.data = Object.assign(XP.data || {}, {PENGUINS: ALL});\n"
        "})();\n")
    print(f"wrote {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")


def digits(path):
    rows = [list(map(int, l.split(","))) for l in open(path) if l.strip()]
    if len(rows) != 1797 or any(len(r) != 65 for r in rows):
        sys.exit("dsdata.py: expected 1,797 rows of 64 values and a label")
    s = "".join(str(r[64]) + "".join(ALPHA[v] for v in r[:64]) for r in rows)
    out = ROOT / "assets" / "digits.js"
    out.write_text(
        "/*\n"
        " * Handwritten digits: the 1,797 test images of the UCI Optical Recognition of\n"
        " * Handwritten Digits data (E. Alpaydin & C. Kaynak, 1998; CC BY 4.0). Each image\n"
        " * is 8 × 8 blocks, row by row, each 0–16 (ink pixels in a 4 × 4 block of the\n"
        " * original 32 × 32 bitmap). Stored as the label then 64 characters from\n"
        " * '0123456789abcdefg'. Made by tools/dsdata.py.\n"
        " */\n"
        "(function () {\n"
        "  'use strict';\n"
        f"  const RAW = '{s}';\n"
        "  const n = RAW.length / 65, X = new Uint8Array(n * 64), y = new Uint8Array(n);\n"
        "  for (let i = 0; i < n; i++) {\n"
        "    y[i] = +RAW[i * 65];\n"
        "    for (let j = 0; j < 64; j++) X[i * 64 + j] = parseInt(RAW[i * 65 + 1 + j], 17);\n"
        "  }\n"
        "  const XP = window.XP = window.XP || {};\n"
        "  XP.data = Object.assign(XP.data || {}, {DIGITS: {n, X, y}});\n"
        "})();\n")
    print(f"wrote {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")


def digits32(path, keep=300):
    lines = open(path).read().split("\n")
    i = next(k for k, l in enumerate(lines) if len(l) == 32 and set(l) <= set("01"))
    bits, labels = [], []
    while len(labels) < keep:
        rows = lines[i:i + 32]
        if len(rows) < 32 or any(len(r) != 32 for r in rows):
            sys.exit("dsdata.py: ran out of 32 × 32 bitmaps")
        bits.append("".join(rows)); labels.append(lines[i + 32].strip()); i += 33
    packed = bytes(int(b[k:k + 8], 2) for b in bits for k in range(0, 1024, 8))
    out = ROOT / "assets" / "digits32.js"
    out.write_text(
        "/*\n"
        f" * Handwritten digits at full size: the first {keep} of the same 1,797 UCI test digits\n"
        " * as digits.js (E. Alpaydin & C. Kaynak, 1998; CC BY 4.0), as the original 32 × 32\n"
        " * black-and-white bitmaps (optdigits-orig.windep). Counting the ink in each 4 × 4\n"
        " * block gives exactly the 8 × 8 images in digits.js. Stored as 128 bytes per digit\n"
        " * (1,024 bits, row by row), base64. Made by tools/dsdata.py.\n"
        " */\n"
        "(function () {\n"
        "  'use strict';\n"
        f"  const LAB = '{''.join(labels)}';\n"
        f"  const B64 = '{base64.b64encode(packed).decode()}';\n"
        "  const bin = atob(B64), n = LAB.length, X = new Uint8Array(n * 1024), y = new Uint8Array(n);\n"
        "  for (let i = 0; i < n; i++) {\n"
        "    y[i] = +LAB[i];\n"
        "    for (let k = 0; k < 1024; k++) X[i * 1024 + k] = (bin.charCodeAt(i * 128 + (k >> 3)) >> (7 - (k & 7))) & 1;\n"
        "  }\n"
        "  const XP = window.XP = window.XP || {};\n"
        "  XP.data = Object.assign(XP.data || {}, {DIGITS32: {n, X, y}});\n"
        "})();\n")
    print(f"wrote {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    if len(sys.argv) not in (3, 4):
        sys.exit(__doc__)
    penguins(sys.argv[1])
    digits(sys.argv[2])
    if len(sys.argv) == 4:
        digits32(sys.argv[3])
