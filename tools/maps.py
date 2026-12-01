#!/usr/bin/env python3
"""Make assets/digit-maps.js: t-SNE and UMAP maps of the handwritten digits,
precomputed for page 44 (data-science/tsne-umap.html), where running
them live on all 1,797 digits would take too long in a browser.

    python3 tools/maps.py path/to/optdigits.tes

Needs numpy, scikit-learn and umap-learn (for example in a virtual
environment: pip install numpy scikit-learn umap-learn). The digits are the
same 1,797 as assets/digits.js (see tools/dsdata.py for the source).

Writes, each as 12-bit fixed-point coordinates with the layout's bounds:
  TSNE  all 1,797 digits, scikit-learn TSNE, perplexity 30, PCA start, seed 1
  UMAP  all 1,797 digits, umap-learn defaults (15 neighbours, min_dist 0.1), seed 42
  PERP  the first 500 digits at perplexity 2, 5, 30, 50 and 100 (PCA start,
        seed 1), each turned, flipped and scaled to best match the
        perplexity-30 map (Procrustes), so the page can morph between them
"""
import sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
PERPS = [2, 5, 30, 50, 100]


def procrustes(Z, ref):
    """Z turned (and flipped if that fits better) and scaled onto ref, both centred."""
    A, B = Z - Z.mean(0), ref - ref.mean(0)
    U, s, Vt = np.linalg.svd(A.T @ B)
    R = U @ Vt
    return (A @ R) * (s.sum() / (A ** 2).sum()) + ref.mean(0)


def enc(Z):
    lo, hi = Z.min(0), Z.max(0)
    q = np.round((Z - lo) / (hi - lo) * 4095).astype(int)
    return {"lo": [round(float(v), 4) for v in lo], "hi": [round(float(v), 4) for v in hi],
            "s": "".join(f"{v:03x}" for v in q.ravel())}


def main(path):
    from sklearn.manifold import TSNE
    import umap
    A = np.loadtxt(path, delimiter=",", dtype=int)
    X = A[:, :64].astype(float)
    if X.shape != (1797, 64):
        sys.exit("maps.py: expected the 1,797 test digits")
    tsne = TSNE(perplexity=30, init="pca", random_state=1).fit_transform(X)
    um = umap.UMAP(random_state=42).fit_transform(X)
    sub = X[:500]
    perp = {p: TSNE(perplexity=p, init="pca", random_state=1).fit_transform(sub) for p in PERPS}
    perp = {p: procrustes(Z, perp[30]) for p, Z in perp.items()}
    import json
    data = {"TSNE": enc(tsne), "UMAP": enc(um), "PERP": {str(p): enc(perp[p]) for p in PERPS}}
    out = ROOT / "assets" / "digit-maps.js"
    out.write_text(
        "/*\n"
        " * t-SNE and UMAP maps of the 1,797 handwritten digits in digits.js, precomputed\n"
        " * with scikit-learn's TSNE and umap-learn by tools/maps.py (which lists the\n"
        " * settings). Coordinates are 12-bit fixed point, three hex digits each, x then y,\n"
        " * between each layout's lo and hi. PERP: the first 500 digits at several\n"
        " * perplexities, aligned to the perplexity-30 map.\n"
        " */\n"
        "(function () {\n"
        "  'use strict';\n"
        f"  const RAW = {json.dumps(data, separators=(',', ':'))};\n"
        "  const dec = L => { const n = L.s.length / 6, Z = new Float32Array(2 * n);\n"
        "    for (let i = 0; i < 2 * n; i++) { const c = i & 1; Z[i] = L.lo[c] + parseInt(L.s.substr(3 * i, 3), 16) / 4095 * (L.hi[c] - L.lo[c]); }\n"
        "    return Z; };\n"
        "  const PERP = {}; Object.keys(RAW.PERP).forEach(k => { PERP[k] = dec(RAW.PERP[k]); });\n"
        "  const XP = window.XP = window.XP || {};\n"
        "  XP.data = Object.assign(XP.data || {}, {DIGIT_MAPS: {TSNE: dec(RAW.TSNE), UMAP: dec(RAW.UMAP), PERP}});\n"
        "})();\n")
    print(f"wrote {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
