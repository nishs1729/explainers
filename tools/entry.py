#!/usr/bin/env python3
"""Set fields of one catalog entry without opening assets/catalog.js.

    python3 tools/entry.py mcmc --summary "..." --tags "MCMC|Metropolis|burn-in" \
        --select "#heroPlay" --click "#heroSkip,#heroGo" [--title T] [--short S]
    python3 tools/entry.py mcmc            # print the entry
"""
import argparse, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
P = ROOT / "assets" / "catalog.js"
MARK = "window.EXPLAINERS ="


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    for f in ("title", "short", "summary", "tags", "select", "click"):
        ap.add_argument("--" + f)
    a = ap.parse_args()
    src = P.read_text()
    m = re.search(r'\n        \{\n          "id": ' + re.escape(json.dumps(a.id)) + r',\n.*?\n        \}', src, re.S)
    if not m:
        sys.exit(f"entry.py: no topic '{a.id}' in catalog.js")
    block = m.group(0)
    d = lambda v: json.dumps(v, ensure_ascii=False)
    for f in ("title", "short", "summary"):
        v = getattr(a, f)
        if v is not None:
            block = re.sub(r'(\n          "' + f + r'": ).*?(,?)\n', lambda mm: mm.group(1) + d(v) + mm.group(2) + "\n", block, count=1)
    if a.tags is not None:
        block = re.sub(r'(\n          "tags": ).*?(,?)\n', lambda mm: mm.group(1) + d([t.strip() for t in a.tags.split("|") if t.strip()]) + mm.group(2) + "\n", block, count=1)
    if a.select is not None or a.click is not None:
        cur = json.loads("{" + re.search(r'"preview": (\{.*?\})', block).group(1)[1:])
        if a.select is not None:
            cur["select"] = a.select
        if a.click is not None:
            cur["click"] = [c.strip() for c in a.click.split(",") if c.strip()]
        block = re.sub(r'"preview": \{.*?\}', lambda mm: '"preview": { "select": ' + d(cur["select"]) + ', "click": ' + d(cur["click"]) + " }", block, count=1)
    new = src[:m.start()] + block + src[m.end():]
    json.loads(new[new.rindex(MARK) + len(MARK):].strip().rstrip(";"))
    if new != src:
        P.write_text(new)
    print(block.strip("\n"))


if __name__ == "__main__":
    main()
