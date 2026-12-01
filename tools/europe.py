#!/usr/bin/env python3
"""Make assets/europe-genes.js: the principal components of 1,387 Europeans'
DNA from Novembre et al. (2008), and an outline map of Europe, for page 46
(data-science/genes-mirror-geography.html).

    python3 tools/europe.py path/to/Novembre_etal_2008_misc/files path/to/natural-earth

The genotypes themselves (POPRES) are controlled-access, but the authors
published the results of their PCA in the repository
  https://github.com/NovembreLab/Novembre_etal_2008_misc
and the first folder is its files/ folder, of which this uses
  PCA.txt                                                 ID, country, the country's longitude and latitude
  POPRES_08_24_01.EuroThinFinal.LD_0.8.exLD.out0-PCA.eigs the top 20 components (smartpca, unit length)
  POPRES_08_24_01.EuroThinFinal.LD_0.8.exLD.out0-PCA.eval all 1,386 eigenvalues
Kept: each person's country and their scores on the top 10 components, exactly
as published (four decimals, stored as whole numbers in three hex digits), and
the top 20 eigenvalues with their total. Component 2 is turned upside down
(a component's sign is arbitrary), so the plot needs only a 16° turn to become
the map, as in the paper. "Serbia and Montenegro" appears under two codes and is
merged.

The second folder holds two Natural Earth files (public domain), from
  https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
  ne_50m_land.geojson, ne_50m_admin_0_boundary_lines_land.geojson
clipped to Europe, simplified (Douglas–Peucker, 0.04°), and stored as longitude
and latitude in hundredths of a degree, each point as the step from the last.
Needs numpy.
"""
import json, sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
STEM = "POPRES_08_24_01.EuroThinFinal.LD_0.8.exLD.out0-PCA"
BOX = (-20.0, 28.0, 50.0, 72.0)   # lon0, lat0, lon1, lat1
TOL = 0.04
K = 10
NAMES = {"Serbia and Montenegro": "Serbia & Montenegro", "Macedonia, The Former Yugoslav Republic Of": "North Macedonia",
         "Russian Federation": "Russia", "Bosnia and Herzegovina": "Bosnia & Herzegovina", "Swiss-French": "Swiss (French)",
         "Swiss-German": "Swiss (German)", "Swiss-Italian": "Swiss (Italian)", "United Kingdom": "UK", "Czech Republic": "Czechia"}


def people(folder):
    rows = [l.rstrip("\n").split("\t") for l in open(folder / "PCA.txt")][1:]
    E = {}
    for l in open(folder / f"{STEM}.eigs").read().split("\n")[1:]:
        t = l.split()
        if t: E[t[0]] = [float(v) for v in t[2:2 + K]]
    ev = [float(v) for v in open(folder / f"{STEM}.eval").read().split()]
    if len(rows) != 1387: sys.exit("europe.py: expected 1,387 people")
    cs = {}
    for r in rows:
        c = r[1]
        if c not in cs: cs[c] = {"name": NAMES.get(c, c), "lon": round(float(r[3]), 2), "lat": round(float(r[4]), 2), "n": 0}
        cs[c]["n"] += 1
    order = sorted(cs, key=lambda c: -cs[c]["n"])
    idx = {c: i for i, c in enumerate(order)}
    pcs, who = [], []
    for r in rows:
        v = E[r[0]]
        if abs(v[0] - float(r[5])) > 1e-9 or abs(v[1] - float(r[6])) > 1e-9: sys.exit("europe.py: components do not match PCA.txt")
        v = v[:]; v[1] = -v[1]
        q = [int(round(x * 1e4)) for x in v]
        if max(abs(x) for x in q) > 2047: sys.exit("europe.py: a score is out of range")
        pcs.append("".join(f"{x + 2048:03x}" for x in q)); who.append(idx[r[1]])
    return [cs[c] for c in order], who, "".join(pcs), [round(x, 4) for x in ev[:20]], round(sum(ev), 3)


def clip(ring, lo, hi, axis, keep_lo):
    """Sutherland–Hodgman against one edge of the box."""
    out = []
    lim = lo if keep_lo else hi
    inside = (lambda p: p[axis] >= lim) if keep_lo else (lambda p: p[axis] <= lim)
    for i in range(len(ring)):
        a, b = ring[i - 1], ring[i]
        if inside(b):
            if not inside(a): out.append(cut(a, b, axis, lim))
            out.append(b)
        elif inside(a): out.append(cut(a, b, axis, lim))
    return out


def cut(a, b, axis, lim):
    t = (lim - a[axis]) / (b[axis] - a[axis])
    return (a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]))


def clip_poly(ring):
    for axis, lo, hi in ((0, BOX[0], BOX[2]), (1, BOX[1], BOX[3])):
        ring = clip(ring, lo, hi, axis, True)
        if ring: ring = clip(ring, lo, hi, axis, False)
        if not ring: return []
    return ring


def clip_line(line):
    """Split a polyline into the runs inside the box (no edge cutting needed for faint borders)."""
    runs, cur = [], []
    for p in line:
        if BOX[0] <= p[0] <= BOX[2] and BOX[1] <= p[1] <= BOX[3]: cur.append(p)
        elif cur: runs.append(cur); cur = []
    if cur: runs.append(cur)
    return [r for r in runs if len(r) > 1]


def dp(pts, tol):
    if len(pts) < 3: return pts
    a, b = np.array(pts[0]), np.array(pts[-1]); P = np.array(pts)
    d = b - a; n = np.hypot(*d)
    dist = np.hypot(*(P - a).T) if n == 0 else np.abs(d[0] * (P[:, 1] - a[1]) - d[1] * (P[:, 0] - a[0])) / n
    i = int(dist.argmax())
    if dist[i] <= tol: return [pts[0], pts[-1]]
    return dp(pts[:i + 1], tol)[:-1] + dp(pts[i:], tol)


def enc(pts):
    out, px, py = [], 0, 0
    for x, y in pts:
        qx, qy = int(round(x * 100)), int(round(y * 100))
        if out and qx == px and qy == py: continue
        out += [qx - px, qy - py]; px, py = qx, qy
    return out


def outline(folder):
    land = json.load(open(folder / "ne_50m_land.geojson"))
    polys = []
    for f in land["features"]:
        g = f["geometry"]
        for poly in (g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]):
            ring = [tuple(p) for p in poly[0]]
            xs = [p[0] for p in ring]; ys = [p[1] for p in ring]
            if max(xs) < BOX[0] or min(xs) > BOX[2] or max(ys) < BOX[1] or min(ys) > BOX[3]: continue
            r = clip_poly(ring)
            if len(r) < 3: continue
            r = dp(r + [r[0]], TOL)
            ar = 0.5 * abs(sum(r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1] for i in range(len(r) - 1)))
            if ar < 0.05 or len(r) < 4: continue
            polys.append(enc(r))
    bl = json.load(open(folder / "ne_50m_admin_0_boundary_lines_land.geojson"))
    lines = []
    for f in bl["features"]:
        g = f["geometry"]
        for line in (g["coordinates"] if g["type"] == "MultiLineString" else [g["coordinates"]]):
            for run in clip_line([tuple(p) for p in line]):
                r = dp(run, TOL)
                if len(r) > 1: lines.append(enc(r))
    return polys, lines


def main(pfold, nfold):
    countries, who, pcs, ev, tot = people(Path(pfold))
    polys, lines = outline(Path(nfold))
    data = {"countries": countries, "who": "".join(f"{i:02x}" for i in who), "pcs": pcs, "k": K, "eval": ev, "total": tot,
            "land": polys, "borders": lines}
    out = ROOT / "assets" / "europe-genes.js"
    out.write_text(
        "/*\n"
        " * Page 46: the top 10 principal components of 1,387 Europeans' DNA (197,146 positions),\n"
        " * as published by J. Novembre et al. with “Genes mirror geography within Europe”,\n"
        " * Nature 456: 98–101 (2008), github.com/NovembreLab/Novembre_etal_2008_misc;\n"
        " * component 2's sign flipped. Outline map: Natural Earth 1:50m land and borders,\n"
        " * public domain, simplified. Made by tools/europe.py, which describes the encoding.\n"
        " */\n"
        "(function () {\n"
        "  'use strict';\n"
        f"  const RAW = {json.dumps(data, separators=(',', ':'), ensure_ascii=False)};\n"
        "  const n = RAW.who.length / 2, k = RAW.k, who = new Uint8Array(n), pcs = new Float32Array(n * k);\n"
        "  for (let i = 0; i < n; i++) who[i] = parseInt(RAW.who.substr(2 * i, 2), 16);\n"
        "  for (let i = 0; i < n * k; i++) pcs[i] = (parseInt(RAW.pcs.substr(3 * i, 3), 16) - 2048) / 1e4;\n"
        "  const dec = a => { const o = []; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push([x / 100, y / 100]); } return o; };\n"
        "  const XP = window.XP = window.XP || {};\n"
        "  XP.data = Object.assign(XP.data || {}, {EUROPE: {countries: RAW.countries, n, k, who, pcs, eval: RAW.eval, total: RAW.total,\n"
        "    land: RAW.land.map(dec), borders: RAW.borders.map(dec)}});\n"
        "})();\n")
    print(f"wrote {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB): {len(countries)} countries, {len(polys)} land polygons, {len(lines)} border lines")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(*sys.argv[1:])
