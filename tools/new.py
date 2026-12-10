#!/usr/bin/env python3
"""Scaffold a new explainer page and do all the bookkeeping for it.

    python3 tools/new.py mcmc                 # id = its anchor in plan.md
    python3 tools/new.py mcmc --dry-run       # show what would change
    python3 tools/new.py kmeans --category data-science --title "Clustering" --no-series

Does, in one go:
  1. prints the page's spec from plan.md (so it need not be read separately);
  2. writes <category>/<id>.html: head boilerplate, hero, toc and one stub
     section per spec section, uses cards, quiz, sources, next link, and an
     inline script with XP.lib imported and an empty quiz;
  3. adds the topic to assets/catalog.js (summary and tags are TODO: fill
     them in; tools/check.py fails while any TODO is left), and to its series
     (created from plan.md's group heading if it does not exist yet);
  4. turns the previous page's "<strong>Title</strong> (coming soon)" into a link;
  5. ticks the checkbox in plan.md and deletes the page's spec block.

Category, title and series come from plan.md when the id has an entry there;
flags override them. Flags --katex, --datasets, --stage add those includes.
"""
import argparse, html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://nishs1729.github.io/explainers/"
MARK = "window.EXPLAINERS ="
KATEX = "https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/"
NO_SERIES_GROUPS = {"capstones"}           # plan.md groups whose pages are standalone


def die(msg):
    sys.exit("new.py: " + msg)


# ---------- plan.md ----------
def plan_info(lines, pid):
    """Return dict(spec, start, end, category, group, group_title, group_blurb, title) or None."""
    anchor = f'<a id="{pid}"></a>'
    try:
        s = next(i for i, l in enumerate(lines) if l.strip() == anchor)
    except StopIteration:
        return None
    e = s + 1
    while e < len(lines) and not (lines[e].startswith("<a id=") or lines[e].strip() == "---" or re.match(r"#{1,2} ", lines[e])):
        e += 1
    info = {"start": s, "end": e, "spec": "\n".join(lines[s + 1:e]).strip()}
    m = re.match(r"### \*\*(?:\d+\.\s*)?(?:[⚠📖]\s*)*(.+?)\*\*", lines[s + 1]) if s + 1 < len(lines) else None
    info["title"] = m.group(1).strip() if m else None
    cat = group = gtitle = gblurb = None
    for i in range(s - 1, -1, -1):
        l = lines[i]
        if group is None and l.startswith("## ") and i > 0 and lines[i - 1].startswith("<a id="):
            group = re.search(r'id="([^"]+)"', lines[i - 1]).group(1)
            gtitle = l[3:].strip()
            para = []
            for j in range(i + 1, s):
                if lines[j].strip() == "" and para:
                    break
                if lines[j].strip():
                    para.append(lines[j].strip())
            gblurb = " ".join(para)
        if l.startswith("# "):
            cat = {"Statistics": "statistics", "Data science": "data-science", "Probability": "probability"}.get(l[2:].strip())
            break
    info.update(category=cat, group=group, group_title=gtitle, group_blurb=gblurb)
    return info


def spec_field(spec, name):
    m = re.search(r"\*\*" + re.escape(name) + r":\*\*\s*(.+)", spec)
    return m.group(1).strip() if m else ""


def spec_list(spec, name):
    out, on = [], False
    for l in spec.split("\n"):
        l = l.lstrip("> ").rstrip()
        if l.startswith(f"**{name}:**"):
            on = True
            continue
        if on:
            if l.startswith("- "):
                out.append(l[2:].strip())
            elif l.strip() and not l.startswith(" "):
                break
    return out


# ---------- catalog.js ----------
def load_catalog(src):
    return json.loads(src[src.rindex(MARK) + len(MARK):].strip().rstrip(";"))


def j(v):
    return json.dumps(v, ensure_ascii=False)


def topic_block(t):
    return ("        {\n"
            f'          "id": {j(t["id"])},\n'
            f'          "title": {j(t["title"])},\n'
            f'          "short": {j(t["short"])},\n'
            f'          "path": {j(t["path"])},\n'
            f'          "summary": {j(t["summary"])},\n'
            f'          "tags": {j(t["tags"])},\n'
            '          "preview": { "select": "#heroPlay", "click": [] }\n'
            "        }")


def insert_topic(src, after_path, block):
    if not after_path:
        die("category has no topics yet: add its first catalog entry by hand")
    i = src.index(f'"path": {j(after_path)}')
    k = src.index("\n        }", i) + len("\n        }")
    return src[:k] + ",\n" + block + src[k:]


def add_to_series(src, series_id, pid):
    si = src.index(f'"id": {j(series_id)}')
    ti = src.index('"topics": [', si)
    k = src.index("]", ti)
    sep = ", " if src[ti + len('"topics": ['):k].strip() else ""
    return src[:k] + sep + j(pid) + src[k:]


def new_series(src, cat_id, cat, s):
    block = ("        {\n"
             f'          "id": {j(s["id"])},\n'
             f'          "title": {j(s["title"])},\n'
             f'          "blurb": {j(s["blurb"])},\n'
             f'          "topics": {j(s["topics"])}\n'
             "        }")
    ci = src.index(f'"id": {j(cat_id)}')
    if cat.get("series"):
        last = cat["series"][-1]["id"]
        i = src.index(f'"id": {j(last)}', ci)
        k = src.index("\n        }", i) + len("\n        }")
        return src[:k] + ",\n" + block + src[k:]
    k = src.index('"topics": [', ci)
    return src[:k] + '"series": [\n' + block + "\n      ],\n      " + src[k:]


# ---------- page ----------
def esc(s):
    return html.escape(s, quote=False)


def strip_md(s):
    return re.sub(r"\*\*(.+?)\*\*", r"\1", s).replace("`", "")


def page_html(pid, title, category, num, spec, next_title, katex, datasets, stage):
    idea, hook, predict = spec_field(spec, "Idea"), spec_field(spec, "Hook"), spec_field(spec, "Predict first")
    secs = []
    for raw in spec_list(spec, "Sections"):
        if re.match(r"(?i)^uses\b", strip_md(raw)):
            continue
        m = re.match(r"\*\*(.+?)\*\*:?\s*(.*)", raw)
        h, note = (m.group(1), m.group(2)) if m else (strip_md(raw), "")
        words, sid = re.sub(r"[^a-z0-9]+", " ", h.lower()).split(), ""
        for w in words:
            if sid and len(sid) + 1 + len(w) > 24:
                break
            sid = f"{sid}-{w}" if sid else w
        sid = sid or f"s{len(secs) + 1}"
        secs.append((sid, h, note))
    widgets = spec_list(spec, "Widgets")
    links = spec_field(spec, "Links")
    css_k = f'<link rel="stylesheet" href="{KATEX}katex.min.css">\n' if katex else ""
    js = ""
    if katex:
        js += f'<script src="{KATEX}katex.min.js"></script>\n<script src="{KATEX}contrib/auto-render.min.js"></script>\n'
    js += '<script src="../assets/explainer.js"></script>\n'
    if datasets or stage:
        js += '<script src="../assets/datasets.js"></script>\n'
    if stage:
        js += '<script src="../assets/linalg.js"></script>\n<script src="../assets/stage.js"></script>\n'
    plan_note = "\n".join(f"  {l}" for l in [f"Idea: {idea}", f"Hook: {hook}", f"Predict first: {predict}"]
                          + [f"Widget: {w}" for w in widgets] + [f"Links: {links}"]) if spec else "  (no plan.md spec)"
    toc = "\n".join(f'    <li><a href="#{sid}">{esc(h)}</a></li>' for sid, h, _ in secs)
    toc += '\n    <li><a href="#uses">Where you will meet it</a></li>'
    body = []
    for n, (sid, h, note) in enumerate(secs, 1):
        body.append(f"""<!-- {n} -->
<section id="{sid}">
  <div class="secnum">{n:02d}</div>
  <h2>{esc(h)}</h2>
  <p>TODO{(': ' + esc(strip_md(note))) if note else ''}</p>
</section>
""")
    nu = len(secs) + 1
    nxt = f'<p>Next, TODO. <strong>{esc(next_title)}</strong> (coming soon).</p>' if next_title else "<p>TODO: closing line.</p>"
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)} — a visual introduction</title>
<script>try{{var t=localStorage.getItem('xp-theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}}catch(e){{}}</script>
{css_k}<link rel="stylesheet" href="../assets/site.css">
<link rel="stylesheet" href="../assets/explainer.css">
<style>
/* page {num or pid} */
</style>
<script src="../assets/catalog.js" defer></script>
<script src="../assets/site.js" defer></script>
</head>
<body>
<!-- plan (delete when done):
{esc(plan_note)}
-->
<main>

<header class="hero">
  <p class="kicker">A visual introduction</p>
  <h1>{esc(title)}</h1>
  <p class="lede">TODO hook{(': ' + esc(hook)) if hook else ''}</p>
  <div class="hero-play" id="heroPlay">
    <p class="ask">TODO predict{(': ' + esc(predict)) if predict else ''}</p>
    <canvas id="heroChart" style="height:360px" role="img" aria-label="TODO"></canvas>
    <div class="legend"></div>
    <div class="controls">
      <button class="btn primary" id="heroGo">TODO</button>
    </div>
    <p class="hint" id="heroHint" aria-live="polite"></p>
  </div>
</header>

<nav class="toc" aria-label="Contents">
  <ol>
{toc}
  </ol>
</nav>

{"".join(body)}
<!-- {nu} -->
<section id="uses">
  <div class="secnum">{nu:02d}</div>
  <h2>Where you will meet it</h2>
  <div class="cards">
    <div class="card"><h4>TODO</h4><p>TODO</p></div>
  </div>

  <h3>Check yourself</h3>
  <div class="widget">
    <div class="quiz" id="quiz"></div>
    <div class="readout" id="quizScore" style="margin-top:10px" aria-live="polite"></div>
  </div>

  <p>Sources: TODO.</p>
  {nxt}
</section>
</main>

{js}<script>
(function(){{
'use strict';
const {{$, $$, C, clamp, MONO, RM, fit, redraws, bindRange, pickBtns, cax, dot, vline, txt, panelTitle, rng}} = XP.lib;

/* ---------- hero ---------- */
(function(){{
  const cv = $('#heroChart');
  function draw(){{
    const {{ctx, w, h}} = fit(cv);
    // TODO
  }}
  draw(); redraws.push(draw);
}})();

/* ---------- quiz ---------- */
(function(){{
  const Q = [
    // {{s: 'question', o: ['a', 'b', 'c'], a: 0, e: 'why'}}  — include one "predict" and one "which reading is wrong" question
  ];
  XP.quiz(Q);
}})();
}})();
</script>
</body>
</html>
"""


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("id")
    ap.add_argument("--category")
    ap.add_argument("--title")
    ap.add_argument("--short")
    ap.add_argument("--series", help="series id to append to (default: the plan.md group)")
    ap.add_argument("--no-series", action="store_true")
    ap.add_argument("--katex", action="store_true")
    ap.add_argument("--datasets", action="store_true", help="load assets/datasets.js (XP.data)")
    ap.add_argument("--stage", action="store_true", help="load datasets.js, linalg.js and stage.js")
    ap.add_argument("--force", action="store_true", help="overwrite an existing page file")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    pid = a.id

    plan_p = ROOT / "plan.md"
    plan_lines = plan_p.read_text().split("\n")
    info = plan_info(plan_lines, pid) or {}
    spec = info.get("spec", "")
    category = a.category or info.get("category") or die("no plan.md entry for this id: pass --category")
    title = a.title or info.get("title") or die("pass --title")
    short = a.short or title

    cat_p = ROOT / "assets" / "catalog.js"
    src = cat_p.read_text()
    catalog = load_catalog(src)
    cat = next((c for c in catalog["categories"] if c["id"] == category), None) or die(f"no category '{category}' in catalog.js")
    if any(t["id"] == pid for c in catalog["categories"] for t in c["topics"]):
        die(f"'{pid}' is already in catalog.js")
    path = f"{category}/{pid}.html"
    page_p = ROOT / path
    if page_p.exists() and not a.force:
        die(f"{path} exists (use --force)")

    # series
    series_id, create = None, None
    if not a.no_series:
        series_id = a.series or info.get("group")
        if series_id in NO_SERIES_GROUPS and not a.series:
            series_id = None
        if series_id and not any(s["id"] == series_id for s in cat.get("series", [])):
            if a.series and not info.get("group") == a.series:
                die(f"no series '{series_id}' in category '{category}'")
            create = {"id": series_id, "title": info.get("group_title") or series_id,
                      "blurb": info.get("group_blurb") or "TODO", "topics": [pid]}

    # position: after the series' last topic, else at the end of the category
    order = [t["id"] for t in cat["topics"]]
    after = None
    if series_id and not create:
        s = next(s for s in cat["series"] if s["id"] == series_id)
        after = s["topics"][-1] if s["topics"] else None
    elif order:
        after = order[-1]
    after_t = next((t for t in cat["topics"] if t["id"] == after), None)

    # numbering and next page from the plan checklist
    num, next_title = None, None
    for i, l in enumerate(plan_lines):
        m = re.match(r"- \[ \] \[(\d+)\.\s*(?:[⚠📖]\s*)*(.+?)\]\(#" + re.escape(pid) + r"\)", l)
        if m:
            num = m.group(1)
            for l2 in plan_lines[i + 1:]:
                m2 = re.match(r"- \[ \] \[\d+\.\s*(?:[⚠📖]\s*)*(.+?)\]\(#", l2)
                if m2:
                    next_title = m2.group(1)
                    break
                if l2.startswith("## "):
                    break
            break

    # --- apply ---
    changes = []
    topic = {"id": pid, "title": title, "short": short, "path": path, "summary": "TODO", "tags": ["TODO"]}
    new_src = insert_topic(src, after_t["path"] if after_t else None, topic_block(topic))
    if create:
        new_src = new_series(new_src, category, cat, create)
        changes.append(f"catalog.js: new series '{series_id}' ({create['title']})")
    elif series_id:
        new_src = add_to_series(new_src, series_id, pid)
        changes.append(f"catalog.js: appended to series '{series_id}'")
    load_catalog(new_src)  # must still parse
    changes.append(f"catalog.js: topic '{pid}' after '{after}'")

    prev_note = None
    if after_t:
        pp = ROOT / after_t["path"]
        ptxt = pp.read_text()
        names = {title.lower(), short.lower()}
        hits = [h for h in re.findall(r"<strong>([^<]+)</strong> \(coming soon\)", ptxt) if html.unescape(h).lower() in names]
        rel = Path("../" + path).as_posix() if Path(after_t["path"]).parent != Path(path).parent else f"{pid}.html"
        if len(hits) == 1:
            ptxt = ptxt.replace(f"<strong>{hits[0]}</strong> (coming soon)", f'<a href="{rel}"><strong>{hits[0]}</strong></a>')
            prev_note = (pp, ptxt)
            changes.append(f"{after_t['path']}: linked '{hits[0]}' → {rel}")
        else:
            changes.append(f"{after_t['path']}: no '<strong>{title}</strong> (coming soon)' found; add the next link ({rel}) by hand")
    others = [str(p.relative_to(ROOT)) for p in ROOT.glob("*/*.html")
              if p.suffix == ".html" and re.search(re.escape(title) + r"</strong>\)? \(coming soon\)", p.read_text())
              and (not after_t or p != ROOT / after_t["path"])]
    if others:
        changes.append("also mention it as coming soon (update by hand): " + ", ".join(others))

    new_plan = None
    if info:
        pl = plan_lines[:info["start"]] + plan_lines[info["end"]:]
        t = "\n".join(pl)
        t = re.sub(r"- \[ \] \[([^\]]+)\]\(#" + re.escape(pid) + r"\)", lambda m: f"- [x] [{m.group(1)}]({SITE}{path})", t)
        t = re.sub(r"\n{3,}", "\n\n", t)
        new_plan = t
        changes.append("plan.md: ticked and spec removed")

    page = page_html(pid, title, category, num, spec, next_title, a.katex, a.datasets, a.stage)
    changes.insert(0, f"{path}: skeleton ({len(page)} bytes)")

    print("=== spec (from plan.md) ===\n" + (spec or "(none)") + "\n")
    print("=== changes" + (" (dry run)" if a.dry_run else "") + " ===")
    for c in changes:
        print(" -", c)
    if a.dry_run:
        return
    page_p.write_text(page)
    cat_p.write_text(new_src)
    if prev_note:
        prev_note[0].write_text(prev_note[1])
    if new_plan is not None:
        plan_p.write_text(new_plan)
    print(f"""
next: fill every TODO in {path}; set the catalog entry with
  python3 tools/entry.py {pid} --summary "..." --tags "a|b|c|d" --click "#heroGo"
then:
  python3 tools/verify.py {pid} && python3 tools/check.py && python3 tools/thumbs.py {pid}""")


if __name__ == "__main__":
    main()
