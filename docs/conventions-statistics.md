## Statistics: how every page works

Probability pages are each about *a thing* (a distribution). Statistics pages are each about
*a way of reasoning*, so they are built differently. These rules apply to all 37 statistics pages; the
per-page entries in plan.md only list what is specific to each page.

### One idea per page
- Every page has a single central idea, stated in one sentence (the **Idea** line of its plan.md entry).
  If a section doesn't serve that idea, it belongs on another page.
- 5–7 sections, **one centrepiece widget** (marked ★) that carries the idea, plus 1–3 small
  supporting widgets. Shorter than the probability pages.

### Page anatomy (in this order)
1. **Hook.** Open with the concrete question or true story (the **Hook** line). No jargon in
   the first screen; the concept gets its name only once the reader needs it.
2. **Predict.** Before any reveal, the reader commits a guess: drags a marker, picks an answer,
   types a number (the **Predict first** line). Afterwards, show their guess next to the truth.
3. **Simulate.** Answer the question by brute force: sampling, shuffling, resampling, live in
   the browser. This is where the idea is *felt*.
4. **Shortcut.** Only now the formula or named test, presented as a fast approximation to the
   simulation the reader just watched. Overlay formula and simulation in one chart.
5. **When it fails / how it fools you.** Assumptions, misreadings, the trap.
6. **Uses** and **quiz.** The quiz always includes one "predict" question and one
   "which of these readings is wrong" question.

### Simulation first
- Resampling (bootstrap, shuffling) is introduced on pages 5–6, *before* any named test.
  Every later test (t, χ², F, regression slopes) is shown next to its shuffle/bootstrap
  equivalent so the reader sees they agree.
- Downey's frame, used throughout: *every test is the same test*: compute a number from the
  data, build the world where nothing is going on, see where your number lands.

### Games and interaction patterns (reused across pages)
- **Line-up:** 20 small plots, 19 made by chance and one real; click the real one.
  Used on pages 1, 26, 29, 31.
- **Predict slider:** drag where you think the answer is, then reveal.
- **Scoreboard:** the reader makes many decisions; the page tallies their hits and misses.
  Used on pages 9, 10, 22.
- **Cheat sandbox:** the reader tries to get a "result" out of noise. Pages 14, 32.
- **Your own data:** most centrepieces have a "use my data" mode: draw a population, paste
  numbers, or flip a real coin and type the results.

### Running datasets (the cast)
Introduced on page 1, reused everywhere so the reader never re-learns a context. Embed the
same numbers on every page that uses them.
- **Button test (A/B):** a website tests its gray button (A) against an orange one (B).
  A: 1,000 visitors, 50 clicks (5.0%). B: 1,000 visitors, 64 clicks (6.4%).
  Deliberately *ambiguous*: two-proportion z ≈ 1.35, p ≈ 0.21 by shuffling (0.18 by formula), yet with flat priors
  P(B better) ≈ 0.91. Needs ~4,300 per arm for 80% power. Pages 1, 6–10, 12, 18, 20, 36.
- **Sleep trial:** the real Cushny & Peebles (1905) data that Student used in 1908
  (R's `sleep` dataset): extra hours of sleep for 10 patients on two drugs.
  Drug 1: 0.7, −1.6, −0.2, −1.2, −0.1, 3.4, 3.7, 0.8, 0.0, 2.0.
  Drug 2: 1.9, 0.8, 1.1, 0.1, −0.1, 4.4, 5.5, 1.6, 4.6, 3.4.
  Paired differences: mean 1.58, t ≈ 4.06 (df 9). Small n makes it perfect for exact
  shuffles (2¹⁰ = 1,024 sign flips) and for t. Pages 4, 5, 6, 11, 20.
- **Heights:** Galton's family records as transcribed by Hanley (2004), the `GaltonFamilies`
  dataset: 205 families, 934 adult children (481 sons). Mid-parent = (father + 1.08 × mother)/2.
  Sons vs mid-parent: r = 0.48. The full data is in `assets/datasets.js` as a compact string
  (father, mother, children in tenths of an inch; daughters negative), along with the sleep
  trial; load it rather than copying it. Pages 1, 26–30, 36.

### Visual language (consistent on every page)
- Same theme tokens as the probability pages. **Real data** = `--accent`; **chance /
  simulated** worlds = `--ink-3` (muted gray); **the reader's own guess or data** = `--gold`;
  right/wrong = `--one`/`--zero`. Coin heads/tails = `--one`/`--zero`.
- The observed value is always a solid vertical line in `--accent` (its mirror for two-sided
  comparisons dashed); null-distribution bars beyond it turn `--accent`.
- In a line-up all panels are drawn in `--ink-2` until the reveal; then the real one turns
  `--accent` and a wrong pick is outlined in `--zero`.
- Individual observations are dots; collections of statistics are histograms that build up
  live as samples arrive (never appear all at once).

### Words and notation
- Say "chance alone" before "null hypothesis", "how much it wobbles" before "standard
  error"; introduce the technical term in bold right after the plain one, once.
- n, x̄, s, θ (true value), θ̂ (estimate), SE. Bayesian pages: prior, likelihood, posterior.
- American spelling on the pages, as in the probability series.

### Accuracy
- Every historical number (polio trial, Challenger, AF447, Berkeley, tank counts…) is checked
  against the cited source before publishing, and the source is named on the page.
- The usual simplified tellings (Wald's bombers, Mendel) say so where the record is more
  nuanced.

### Catalog
- Category `statistics`, folder `statistics/`, file name = the anchor id in plan.md
  (`statistics/is-it-real.html`, …). `chi-square-tests` keeps its `-tests` suffix so ids
  stay unique across the site.
- Series: **Learning from data** (1–15), **Bayesian inference** (16–25, with Likelihood as
  its first step), **Relationships and regression** (26–35). The two capstones (36–37) are
  standalone.
