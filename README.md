# Explainers
Visual explainers of topics of my interest

**Live site: <https://nishs1729.github.io/explainers/>**

Open `index.html` for the full collection. Everything is static HTML, so the
site works straight from the repo on GitHub Pages or opened locally.

## Layout

```
index.html              home page: cards or list view, search
assets/
  catalog.js            the list of every explainer (the single source of truth)
  site.js, site.css     theme tokens, top bar, theme switch, series navigation, footer
  explainer.css         shared layout, typography, widgets, tables, and quiz styles
  explainer.js          shared DOM, HiDPI canvas, chart, math, and quiz helpers (XP.lib)
  datasets.js           shared datasets for statistics explainers (XP.data)
  stage.js              the transformation stage for data-science pages (XP.stage)
  linalg.js             eigen-decomposition and SVD, run live (XP.linalg)
  portrait.js           Galton's portrait as pixels, made by tools/portrait.py
  penguins.js, digits.js, digits32.js  Palmer penguins and UCI handwritten digits (8 × 8, and 32 × 32 scans), made by tools/dsdata.py
  digit-maps.js         precomputed t-SNE and UMAP maps of the digits, made by tools/maps.py
  digit-parts.js        precomputed NMF parts of the digits, made by tools/parts.py
  voices.js             two public-domain speech clips (LibriVox), made by tools/voices.py
  europe-genes.js       principal components of 1,387 Europeans (Novembre et al. 2008) and a map outline, made by tools/europe.py
  quotes.js             the footer's random quotes (each with a traceable source)
  home.js               renders the home page from the catalog
  thumbs/               card images, <id>-light.png and <id>-dark.png
probability/            one folder per category, one file per topic
  bernoulli.html …
statistics/, data-science/
tools/
  check.py              checks catalog, files and every link/#anchor
  thumbs.py             regenerates the card images with headless Chrome
  verify.py             runs headless-Chrome runtime & visual diff checks
  portrait.py           rebuilds assets/portrait.js from the source photograph
  dsdata.py             rebuilds assets/penguins.js, digits.js and digits32.js from the source files
  maps.py               rebuilds assets/digit-maps.js (needs scikit-learn and umap-learn)
  parts.py              rebuilds assets/digit-parts.js (needs scikit-learn)
  voices.py             rebuilds assets/voices.js from the LibriVox recordings (needs ffmpeg)
  europe.py             rebuilds assets/europe-genes.js from the authors' published PCA files and Natural Earth
```

Each explainer is a self-contained HTML page with only its page-specific styles
and widget scripts; shared theme tokens (`--bg`, `--ink`, `--accent`, …),
components, and chart helpers come from `assets/`.

## Adding an explainer

1. Write the page at `<category>/<topic>.html`. Link other pages relatively
   (`binomial.html`, `../probability/binomial.html`).
2. Add these lines just before `</head>` (before any page-specific `<style>`):
   ```html
   <script>try{var t=localStorage.getItem('xp-theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}</script>
   <link rel="stylesheet" href="../assets/site.css">
   <link rel="stylesheet" href="../assets/explainer.css">
   <script src="../assets/catalog.js" defer></script>
   <script src="../assets/site.js" defer></script>
   ```
   And before the page's inline `<script>` at the end of `<body>`, load:
   ```html
   <script src="../assets/explainer.js"></script>
   ```
   (plus `<script src="../assets/datasets.js"></script>` if it uses `XP.data`,
   and `<script src="../assets/stage.js"></script>` after it if it uses `XP.stage`).
3. Add an entry to `assets/catalog.js` under its category (a new category is
   a new object in `categories`). To make it part of a reading order, add its
   id to a `series`; otherwise it shows as a standalone topic.
4. `python3 tools/thumbs.py <id>` to make its card images (needs Chrome and Pillow).
5. `python3 tools/check.py` and fix anything it reports.
