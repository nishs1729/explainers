## Dimensionality reduction: how these pages work

The statistics pages are about ways of reasoning under chance. These pages are about
**shape**: a dataset is a cloud of points, and most of what we do to it is move, squash or
redraw that cloud. The intuition is geometric, so it is taught by *watching space move* and
*moving it yourself*. Every rule in [Statistics: how every page works](conventions-statistics.md)
still applies (one idea per page, hook → predict → … → uses and quiz, the visual language,
plain words first, accuracy, the line-up and scoreboard patterns). Only the additions and
changes are listed here.

### Page anatomy: "Simulate" becomes "Move it"
1. **Hook** and **Predict**, as before.
2. **Move it.** Before any formula, the reader moves the geometry: drags arrows, spins a
   line, turns a 3-D cloud, flattens a picture. The algorithm is then *played* as an
   animation from where the reader left off, so their attempt and the answer share one
   picture.
3. **Name it.** The matrix, eigenvector or formula arrives as a name for the motion the
   reader just watched. Symbols are coloured like the objects they stand for (below).
4. **When it fails / how it fools you**, **uses**, **quiz**, as before.

### The 2 → 3 → many ladder
Every page meets its idea three times: in **2-D**, where everything is visible; in **3-D**,
on a cloud the reader can orbit by dragging; and in **many dimensions**, where only shadows,
summaries and reconstructions can be shown. The reader should feel that the 2-D picture
*was* the high-dimensional idea, just small enough to see.

### The stage (shared component)
One reusable widget, `assets/stage.js`, used by every page in the series (38–46) and meant
for the planned neural-network page too, so every transformation looks and behaves the same.
Linear algebra (symmetric eigen, truncated SVD) is in `assets/linalg.js`.
- Background grid, the two basis arrows **î** and **ĵ** (three in 3-D), a unit circle, an
  optional data layer (points, a doodle, or an image), and a live matrix readout.
- **Two-way binding.** Drag an arrow tip and the matrix entries change; type an entry and
  the arrow moves.
- **Ghost.** The untransformed grid stays behind, faint, so "before" is always visible.
- **Scrubber.** Every animation can be paused and dragged back and forth with a time slider.
  Replay and step buttons are always present.
- **Identity kept.** Points keep their colour and identity through every move. Clicking a
  point highlights it on every linked panel. Optional faint trails show where points went.
- **3-D mode.** Drag to orbit, double-click to reset the view. Projections play as points
  sliding along their drop lines onto the plane or line.

### Motion rules (the Manim feel)
These pages use the visual style of 3Blue1Brown's Manim, built live in the browser, not as
video, so the reader can always step in.
- **Never jump.** Every change of view (applying a matrix, switching coordinates, rotating
  onto principal components, switching a distance metric) animates from the old state to the
  new one. Default 1.2 s, ease-in-out.
- **Straight paths by default.** Points travel along straight lines (the map moves through
  (1−t)I + tA), which is what Manim does and which is honest about area: a reflection visibly
  squashes through zero area on its way. Pure rotations are the exception and turn rigidly
  (the angle is interpolated).
- **Staged decompositions.** A product of matrices plays one factor at a time, with a step
  label ("rotate", "stretch", "rotate") and the matching factor highlighted in the formula.
  The end state is checked against the one-shot map by overlaying the two.
- **Colour links symbols to geometry.** The first matrix column, the image of î, the first
  eigenvector and PC1 all use `--axis-1`; the second set uses `--axis-2`; the third uses
  `--axis-3`. In KaTeX formulas the matching entries and symbols take those colours, so the
  reader can see which number moves which arrow.
- **Reduced motion.** Under `prefers-reduced-motion` animations become instant cuts, but the
  scrubber stays, so the in-between states are still available on demand.

### Visual language (additions)
- New theme tokens `--axis-1`, `--axis-2`, `--axis-3` for basis arrows, eigenvectors and
  components (light and dark versions, distinct from `--one`/`--zero`, which keep meaning
  right/wrong).
- Real data `--accent`, chance or noise `--ink-3`, the reader's attempt `--gold`, as before.
  The reader's attempt is always drawn next to the algorithm's answer.
- Projection drop lines and residuals: dashed `--ink-3`. Lost variance or reconstruction
  error is always shown as a quantity (a bar or meter), never only described.
- Image data (digits, photographs) is drawn in grayscale. Components that can be negative
  use a diverging scale (`--axis-1` positive, `--axis-2` negative) with zero as the page
  background.

### Running datasets (the cast for this series)
Each dataset lives in its own file in `assets/` and is loaded, not copied; files built from
outside sources are made by a script in `tools/` whose header names the source.
- **Heights** (from the statistics cast, `datasets.js`): sons vs mid-parent as the standard
  2-D cloud (r = 0.48). Pages 38–41.
- **Palmer penguins:** 344 penguins, 3 species, 4 measurements (bill length, bill depth,
  flipper length, body mass; 333 complete). Gorman, Williams & Fraser (2014); CC0 via the
  `palmerpenguins` package (`penguins.js`). The standard 3-D/4-D cloud with labels the
  methods never see. Pages 41, 42, 44.
- **Handwritten digits:** the UCI optical digits set (1,797 images, 8 × 8 pixels, 0–16
  ink; `digits.js`, and the first 300 as full 32 × 32 bitmaps in `digits32.js`). The
  standard "many dimensions" dataset: 64 numbers per point, and every point can be drawn.
  Pages 41, 43, 44, 45.
- **Cities:** latitude and longitude of about 15 European and 15 world cities. Distances are
  computed great-circle, so they are exact and need no source table. Page 42.
- **Dune meadows:** 20 sites × 30 plant species (Jongman, ter Braak & van Tongeren 1987;
  R `vegan::dune`). The standard ecological distance table. Page 42.
- **A photograph:** a public-domain portrait of Francis Galton by Eveleen Myers (grayscale,
  256 × 256, `portrait.js`), linking back to the heights. Page 40.
- **Two voices:** 8 s each of two LibriVox readings (public domain; `voices.js`). Page 45.
- **European genomes:** the top 10 principal components of 1,387 Europeans published with
  Novembre et al. (2008), plus an outline map (`europe-genes.js`). Page 46.

### Compute
- Everything runs live in the browser where it can: matrices up to 64 × 64, PCA on the
  datasets above, exact t-SNE up to about 500 points, ICA on two signals.
- Heavier runs (t-SNE and UMAP on all 1,797 digits, NMF on the digits) are precomputed by
  `tools/maps.py` and `tools/parts.py` into `digit-maps.js` and `digit-parts.js`. Each page with a precomputed result also has a live
  version on a subsample, so the reader can still change the settings.

### Catalog
- Category `data-science`, folder `data-science/`, file name = the page id
  (`data-science/pca.html`, …). Series **Dimensionality reduction** (38–46). Numbering
  continues from the statistics series so cross-references like "page 26" stay unique.
- Assumes the probability series and statistics pages 1–16 and 26–28 (Normal, Correlation,
  Least squares, Regression to the mean). No prior linear algebra: page 38 builds it.
