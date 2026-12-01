#!/usr/bin/env python3
"""Make assets/voices.js: two short public-domain speech clips for page 45's
cocktail party (data-science/nmf-ica.html).

    python3 tools/voices.py path/to/gettysburg.mp3 path/to/jabberwocky.mp3

Both are LibriVox recordings, which LibriVox dedicates to the public domain:
  gettysburg.mp3   The Gettysburg Address, read by Shurtagal
    https://archive.org/download/gettysburg_shurtagal_librivox/Gettysburg_Address_Lincoln_64kb.mp3
    kept: 13.2 s to 19.55 s, "Four score and seven years ago ... conceived in liberty"
  jabberwocky.mp3  Jabberwocky by Lewis Carroll, read by Claire Goget
    https://archive.org/download/jabberwocky_librivox/jabberwocky_carroll_cg_64kb.mp3
    kept: 7.0 s to 14.85 s, "'Twas brillig ... And the mome raths outgrabe."

Each clip is decoded with ffmpeg to 8,000 samples a second, mono; its average
is removed, it is scaled to the same loudness (root mean square) as the other,
faded in and out over 30 ms and padded with silence to 8 s. It is stored as
4-bit IMA ADPCM (the page decodes it), which keeps each clip to 32 KB.
Needs ffmpeg on PATH and numpy.
"""
import base64, subprocess, sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR, LEN = 8000, 8.0
CLIPS = [("Four score and seven years ago, our fathers brought forth on this continent a new nation, conceived in liberty",
          "The Gettysburg Address, read by Shurtagal", 13.2, 19.55),
         ("’Twas brillig, and the slithy toves did gyre and gimble in the wabe: all mimsy were the borogoves, and the mome raths outgrabe.",
          "Jabberwocky, read by Claire Goget", 7.0, 14.85)]

STEPS = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118,
         130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060,
         1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484,
         7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767]
IDX = [-1, -1, -1, -1, 2, 4, 6, 8]


def adpcm(x):
    """IMA ADPCM: 4 bits per sample, low nibble first."""
    pred, ix, codes = 0, 0, []
    for s in x:
        step = STEPS[ix]
        d = int(s) - pred
        code = 8 if d < 0 else 0
        d = abs(d)
        diff = step >> 3
        if d >= step: code |= 4; d -= step; diff += step
        if d >= step >> 1: code |= 2; d -= step >> 1; diff += step >> 1
        if d >= step >> 2: code |= 1; diff += step >> 2
        pred = max(-32768, min(32767, pred - diff if code & 8 else pred + diff))
        ix = max(0, min(88, ix + IDX[code & 7]))
        codes.append(code)
    if len(codes) % 2: codes.append(0)
    return bytes(codes[i] | (codes[i + 1] << 4) for i in range(0, len(codes), 2))


def load(path, a, b):
    raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.int16).astype(float)[int(a * SR):int(b * SR)]
    x -= x.mean()
    f = int(.03 * SR); ramp = np.linspace(0, 1, f)
    x[:f] *= ramp; x[-f:] *= ramp[::-1]
    return x / np.sqrt((x ** 2).mean())


def main(paths):
    xs = [load(p, a, b) for p, (_, _, a, b) in zip(paths, CLIPS)]
    peak = max(np.abs(x).max() for x in xs)
    n = int(LEN * SR)
    data = []
    for x, (text, who, a, b) in zip(xs, CLIPS):
        y = np.zeros(n); y[:len(x)] = x
        q = np.round(y / peak * 30000).astype(int)
        data.append((base64.b64encode(adpcm(q)).decode(), text, who))
    out = ROOT / "assets" / "voices.js"
    out.write_text(
        "/*\n"
        " * Two voices for the cocktail party on page 45: 8 s each at 8,000 samples a second,\n"
        " * 4-bit IMA ADPCM, base64. LibriVox recordings (public domain): The Gettysburg\n"
        " * Address read by Shurtagal, and Jabberwocky read by Claire Goget. Made by\n"
        " * tools/voices.py, which lists the sources and the seconds kept.\n"
        " */\n"
        "(function () {\n"
        "  'use strict';\n"
        f"  const STEPS = {STEPS}, IDX = [-1, -1, -1, -1, 2, 4, 6, 8];\n"
        "  function decode(b64, n) {\n"
        "    const bin = atob(b64), out = new Float32Array(n); let pred = 0, ix = 0;\n"
        "    for (let i = 0; i < n; i++) {\n"
        "      const code = (bin.charCodeAt(i >> 1) >> ((i & 1) * 4)) & 15, step = STEPS[ix];\n"
        "      let diff = step >> 3; if (code & 4) diff += step; if (code & 2) diff += step >> 1; if (code & 1) diff += step >> 2;\n"
        "      pred = Math.max(-32768, Math.min(32767, code & 8 ? pred - diff : pred + diff));\n"
        "      ix = Math.max(0, Math.min(88, ix + IDX[code & 7]));\n"
        "      out[i] = pred / 32768;\n"
        "    }\n"
        "    return out;\n"
        "  }\n"
        f"  const RAW = {[{'b64': d, 'text': t, 'who': w} for d, t, w in data]!r};\n"
        f"  const n = {n};\n"
        "  const XP = window.XP = window.XP || {};\n"
        "  XP.data = Object.assign(XP.data || {}, {VOICES: {rate: " + str(SR) + ", n, clips: RAW.map(c => ({x: decode(c.b64, n), text: c.text, who: c.who}))}});\n"
        "})();\n")
    print(f"wrote {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1:])
