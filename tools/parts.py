#!/usr/bin/env python3
"""Make assets/digit-parts.js: non-negative matrix factorisation (NMF) parts of
the 1,797 handwritten digits, precomputed for page 45 (data-science/nmf-ica.html).

    python3 tools/parts.py path/to/optdigits.tes

Needs numpy and scikit-learn. For each k in 4, 9, 16, 25 and 36 it fits
scikit-learn's NMF (Frobenius loss, NNDSVDa start, coordinate descent, 2,000
iterations at most, seed 0) to the 1,797 × 64 table of ink counts, X ≈ W H, and
keeps H: k parts, each 64 non-negative numbers (an 8 × 8 image). Each part is
scaled so its largest pixel is 1 (the page refits the weights W for any digit),
the parts are sorted by how much ink they carry over all digits, and each pixel
is stored as two hex digits (0–255).
"""
import json, sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
KS = [4, 9, 16, 25, 36]


def main(path):
    from sklearn.decomposition import NMF
    A = np.loadtxt(path, delimiter=",", dtype=int)
    X = A[:, :64].astype(float)
    if X.shape != (1797, 64):
        sys.exit("parts.py: expected the 1,797 test digits")
    out = {}
    for k in KS:
        m = NMF(n_components=k, init="nndsvda", solver="cd", max_iter=2000, random_state=0)
        W = m.fit_transform(X); H = m.components_
        mx = H.max(1); H = H / mx[:, None]; W = W * mx[None, :]
        order = np.argsort(-(W.sum(0) * H.sum(1)))
        H = H[order]
        err = np.linalg.norm(X - W[:, order] @ H) / np.linalg.norm(X)
        out[str(k)] = "".join(f"{int(round(v * 255)):02x}" for v in H.ravel())
        print(f"k = {k}: relative error {err:.3f}")
    dst = ROOT / "assets" / "digit-parts.js"
    dst.write_text(
        "/*\n"
        " * NMF parts of the 1,797 handwritten digits in digits.js, for k = 4, 9, 16, 25, 36:\n"
        " * k non-negative 8 × 8 images each, largest pixel 1, two hex digits per pixel,\n"
        " * sorted by how much ink they carry. Made with scikit-learn by tools/parts.py.\n"
        " */\n"
        "(function () {\n"
        "  'use strict';\n"
        f"  const RAW = {json.dumps(out, separators=(',', ':'))};\n"
        "  const PARTS = {};\n"
        "  Object.keys(RAW).forEach(k => { const s = RAW[k], H = new Float32Array(s.length / 2); for (let i = 0; i < H.length; i++) H[i] = parseInt(s.substr(2 * i, 2), 16) / 255; PARTS[k] = H; });\n"
        "  const XP = window.XP = window.XP || {};\n"
        "  XP.data = Object.assign(XP.data || {}, {DIGIT_PARTS: PARTS});\n"
        "})();\n")
    print(f"wrote {dst.relative_to(ROOT)} ({dst.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
