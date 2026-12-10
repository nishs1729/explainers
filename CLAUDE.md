# Agent notes (compact; token budget matters)

Static site of interactive explainers. No build. Pages: <category>/<id>.html (probability|statistics|data-science). Catalog = assets/catalog.js (JSON after `window.EXPLAINERS =`).

## New lesson recipe
1. `python3 tools/new.py <id> [--katex] [--datasets] [--stage]` → prints the spec from plan.md, writes skeleton page, adds catalog+series entry, links prev page's "coming soon", ticks plan.md + deletes spec. Use its printed spec; don't open plan.md. `--dry-run` first if unsure. Ids not in plan.md: add `--category --title [--no-series]`.
2. Read ONLY: docs/conventions-statistics.md (stats pages) or docs/conventions-dimred.md (+stats one; data-science pages), docs/xp-lib.md (all of XP.lib, XP.data, XP.stage, CSS classes, tokens). Do NOT read assets/explainer.js|explainer.css|site.*|catalog.js.
3. Style reference if needed: statistics/shrinkage.html. Read a slice, not the whole file: markup `awk '/^<script>$/{s=1} !s' f | cut -c1-200`; one widget `grep -n` then `sed -n a,bp`.
4. Write page: fill skeleton in ONE Write (whole page). Then fix with Edit only. Never re-Write, never re-Read the full file (grep -n / sed -n ranges).
5. Fill catalog entry without opening catalog.js: `python3 tools/entry.py <id> --summary "…" --tags "a|b|c|d" --click "#heroSkip,#heroGo"` (summary ~35–45 words, hook-first, concrete numbers; 4–5 tags; click = buttons thumbs.py presses before capturing #heroPlay).
6. `python3 tools/verify.py <id>` (runtime/DOM/quiz, no images) → `python3 tools/check.py` (fails on any TODO) → `python3 tools/thumbs.py <id>`.
7. Visual check only if needed: screenshot one widget, small viewport; never full-page shots of every theme.

## Page rules (details in conventions docs)
- One idea; 5–7 sections; one ★ centrepiece widget + 1–3 small ones. Order: hook → predict → simulate/move it → shortcut/name it → when it fails → uses + quiz (≥1 predict q, ≥1 "which reading is wrong" q) → sources → "Next, … <strong>Title</strong> (coming soon)." (or link if built).
- Inline `<script>`: `(function(){'use strict'; const {…}=XP.lib; …})();` one IIFE per widget; draw(){fit(cv)…}; `redraws.push(draw)`. Colours via C('--token') at draw time. Respect RM.
- Use XP.lib helpers (rng, txt, panelTitle, ring, hline, seg, cax, frame, tag…); don't redefine them. Page-only CSS in the head `<style>`, minimal.
- Accuracy: every historical number checked against the cited source; sources named on page. American spelling. Plain words before terms.
- Shared data: load assets/*.js, never copy. Never open big data files (digits*.js, digit-*.js, portrait.js, voices.js, europe-genes.js, quotes.js, thumbs/; Read is denied for these in .claude/settings.json); exports listed in docs/xp-lib.md, row format in `head -12 <file>`. datasets.js line 7 is a huge string: `grep -v GALTON`.

## Efficiency
- One lesson per session; start fresh (/clear) between lessons.
- Project default effort is medium (.claude/settings.json). Building from an existing plan.md spec doesn't need high. Use `/effort high` only for writing new specs or hard maths/derivations.
- Don't explore: the recipe above is complete. Don't read README/plan.md/future_plan.md for a lesson.
- Keep tool output small: `| tail`, `| cut -c1-200`, `grep -c`.

## Other
- New shared helper → assets/explainer.js `lib` + docs/xp-lib.md line.
- Commit only when asked. Per lesson: page, catalog.js, prev page, plan.md, thumbs.
