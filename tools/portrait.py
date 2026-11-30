#!/usr/bin/env python3
"""Make assets/portrait.js, the 256 × 256 grayscale portrait of Francis Galton
used by data-science/svd.html.

Source: Eveleen Myers, photograph of Sir Francis Galton, 1890s, National
Portrait Gallery, London (collection item mw127193); public domain. Downloaded from
Wikimedia Commons, "File:Sir Francis Galton, 1890s.jpg" (960 px wide version):
https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Sir_Francis_Galton%2C_1890s.jpg/960px-Sir_Francis_Galton%2C_1890s.jpg

    python3 tools/portrait.py path/to/960px-Sir_Francis_Galton,_1890s.jpg

Needs Pillow. Crops the head and shoulders to a square, converts to grayscale,
resizes to 256 × 256, stretches the contrast slightly and writes the pixels
(row by row, 0 = black, 255 = white) as base64.
"""
import base64, sys
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SIZE = 256
BOX = (60, 120, 930, 990)  # in the 960 × 1433 source


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    im = Image.open(sys.argv[1]).convert("L")
    if im.size != (960, 1433):
        sys.exit(f"portrait.py: expected the 960 × 1433 version, got {im.size}")
    sq = ImageOps.autocontrast(im.crop(BOX).resize((SIZE, SIZE), Image.LANCZOS), cutoff=0.5)
    b64 = base64.b64encode(sq.tobytes()).decode()
    out = ROOT / "assets" / "portrait.js"
    out.write_text(
        "/*\n"
        " * Francis Galton, photographed by Eveleen Myers in the 1890s (National Portrait\n"
        " * Gallery, London; public domain, via Wikimedia Commons). 256 × 256 grayscale,\n"
        " * row by row, 0 = black, 255 = white, base64. Made by tools/portrait.py.\n"
        " */\n"
        "(function () {\n"
        "  'use strict';\n"
        f"  const B64 = '{b64}';\n"
        "  const bin = atob(B64), px = new Uint8Array(bin.length);\n"
        "  for (let i = 0; i < bin.length; i++) px[i] = bin.charCodeAt(i);\n"
        "  const XP = window.XP = window.XP || {};\n"
        f"  XP.data = Object.assign(XP.data || {{}}, {{PORTRAIT: {{w: {SIZE}, h: {SIZE}, px}}}});\n"
        "})();\n"
    )
    print(f"wrote {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
