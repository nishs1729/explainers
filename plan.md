# Plan

## Probability
### Probability distributions

- [x] [Bernoulli](https://nishs1729.github.io/explainers/probability/bernoulli.html)
- [x] [Binomial](https://nishs1729.github.io/explainers/probability/binomial.html)
- [x] [Geometric](https://nishs1729.github.io/explainers/probability/geometric.html)
- [x] [Exponential](https://nishs1729.github.io/explainers/probability/exponential.html)
- [x] [Poisson](https://nishs1729.github.io/explainers/probability/poisson.html)
- [x] [Negative binomial](https://nishs1729.github.io/explainers/probability/negative-binomial.html)
- [x] [Normal](https://nishs1729.github.io/explainers/probability/normal.html)
- [x] [Gamma](https://nishs1729.github.io/explainers/probability/gamma.html)
- [x] [Chi-square](https://nishs1729.github.io/explainers/probability/chi-square.html)
- [x] [Beta](https://nishs1729.github.io/explainers/probability/beta.html)
- [x] [Extreme values](https://nishs1729.github.io/explainers/probability/extreme-values.html)
- [x] [Power laws](https://nishs1729.github.io/explainers/probability/power-laws.html)
- [x] [A Field Guide to Distributions](https://nishs1729.github.io/explainers/probability/field-guide.html)

## Statistics
See [Statistics: how every page works](#statistics-conventions) first.

### Learning from data
- [x] [1. Is that pattern real?](https://nishs1729.github.io/explainers/statistics/is-it-real.html)
- [x] [2. Sampling distributions](https://nishs1729.github.io/explainers/statistics/sampling-distributions.html)
- [x] [3. ⚠ Who's missing?](https://nishs1729.github.io/explainers/statistics/selection-bias.html)
- [x] [4. What makes a good guess](https://nishs1729.github.io/explainers/statistics/estimation.html)
- [x] [5. The bootstrap](https://nishs1729.github.io/explainers/statistics/bootstrap.html)
- [x] [6. Shuffling to test](https://nishs1729.github.io/explainers/statistics/permutation-tests.html)
- [x] [7. p-values](https://nishs1729.github.io/explainers/statistics/p-values.html)
- [x] [8. Confidence intervals](https://nishs1729.github.io/explainers/statistics/confidence-intervals.html)
- [x] [9. Errors and decisions](https://nishs1729.github.io/explainers/statistics/errors.html)
- [x] [10. Power and sample size](https://nishs1729.github.io/explainers/statistics/power.html)
- [x] [11. Student's t](https://nishs1729.github.io/explainers/statistics/student-t.html)
- [x] [12. Chi-square tests](https://nishs1729.github.io/explainers/statistics/chi-square-tests.html)
- [x] [13. ANOVA](https://nishs1729.github.io/explainers/statistics/anova.html)
- [x] [14. ⚠ The garden of forking paths](https://nishs1729.github.io/explainers/statistics/forking-paths.html)
- [x] [15. 📖 The 1954 polio vaccine trial](https://nishs1729.github.io/explainers/statistics/polio-trial.html)

### Bridge
- [x] [16. Likelihood](https://nishs1729.github.io/explainers/statistics/likelihood.html)

### [Bayesian inference](#bayesian-inference)
- [x] [17. Bayes' theorem](https://nishs1729.github.io/explainers/statistics/bayes-theorem.html)
- [ ] [18. Updating beliefs](#updating-beliefs)
- [ ] [19. Choosing priors](#priors)
- [ ] [20. Credible intervals](#credible-intervals)
- [ ] [21. Comparing models](#model-comparison)
- [ ] [22. Shrinkage](#shrinkage)
- [ ] [23. MCMC](#mcmc)
- [ ] [24. ⚠ The prosecutor's fallacy](#prosecutors-fallacy)
- [ ] [25. 📖 Finding Air France 447](#air-france-447)

### [Relationships and regression](#regression)
- [ ] [26. Correlation](#correlation)
- [ ] [27. Least squares](#least-squares)
- [ ] [28. ⚠ Regression to the mean](#regression-to-mean)
- [ ] [29. Is the slope real?](#slope-inference)
- [ ] [30. Multiple regression](#multiple-regression)
- [ ] [31. ⚠ Simpson's paradox](#simpsons-paradox)
- [ ] [32. Overfitting](#overfitting)
- [ ] [33. Logistic regression](#logistic-regression)
- [ ] [34. Generalised linear models](#glm)
- [ ] [35. 📖 The Challenger O-rings](#challenger)

### [Capstones](#capstones)
- [ ] [36. Two lenses, one dataset](#two-lenses)
- [ ] [37. A field guide to tests](#test-guide)

## Data science
See [Dimensionality reduction: how these pages work](#dimred-conventions) first.

### Dimensionality reduction
- [x] [38. Matrices as transformations](https://nishs1729.github.io/explainers/data-science/transformations.html)
- [x] [39. Projections and covariance](https://nishs1729.github.io/explainers/data-science/covariance.html)
- [x] [40. Eigenvectors and SVD](https://nishs1729.github.io/explainers/data-science/svd.html)
- [x] [41. PCA](https://nishs1729.github.io/explainers/data-science/pca.html)
- [x] [42. PCoA and multidimensional scaling](https://nishs1729.github.io/explainers/data-science/pcoa.html)
- [x] [43. ⚠ The curse of dimensionality](https://nishs1729.github.io/explainers/data-science/curse-of-dimensionality.html)
- [x] [44. ⚠ t-SNE and UMAP](https://nishs1729.github.io/explainers/data-science/tsne-umap.html)
- [x] [45. NMF and ICA](https://nishs1729.github.io/explainers/data-science/nmf-ica.html)
- [x] [46. 📖 Genes mirror geography](https://nishs1729.github.io/explainers/data-science/genes-mirror-geography.html)

---

# Statistics

<a id="statistics-conventions"></a>
## Statistics: how every page works

Probability pages are each about *a thing* (a distribution). Statistics pages are each about
*a way of reasoning*, so they are built differently. These rules apply to all 37 statistics pages; the
per-page entries below only list what is specific to each page.

### One idea per page
- Every page has a single central idea, stated in one sentence (the **Idea** line below).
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
- Category `statistics`, folder `statistics/`, file name = the anchor id below
  (`statistics/is-it-real.html`, …). `chi-square-tests` keeps its `-tests` suffix so ids
  stay unique across the site.
- Series: **Learning from data** (1–15), **Bayesian inference** (16–25, with Likelihood as
  its first step), **Relationships and regression** (26–35). The two capstones (36–37) are
  standalone.

---

<a id="bayesian-inference"></a>
## Bayesian inference

Probability as degree of belief, updated by data. Uses the Beta page heavily. Every page
shows, somewhere, the frequentist answer next to the Bayesian one.

<a id="updating-beliefs"></a>
### **18. Updating beliefs**

> **Idea:** posterior ∝ prior × likelihood: belief is a distribution, and data reshapes it.
>
> **Hook:** "One restaurant has 4 of 5 good reviews, another 400 of 500. Which would you trust more?"
>
> **Predict first:** sketch where you think the posterior for each restaurant sits, and how wide.
>
> **Sections:**
>   - **Belief as a curve**: a prior over the unknown rate
>   - **Multiply and renormalise**: prior × likelihood, drawn point by point
>   - **The beta–binomial model**: add successes to α and failures to β
>   - **Watch it learn**: one observation at a time
>   - **Same data, any order**: batch vs sequential updating agree
>   - Uses, quiz
>
> **Widgets:**
>   - ★ Updater: prior, likelihood and posterior stacked; click "good"/"bad" to add a review and watch the posterior shift and narrow
>   - Two restaurants side by side
>
> **Data:** button test (posteriors for A and B, P(B > A) ≈ 0.91).
>
> **Links:** builds on Beta, Binomial, Likelihood, Bayes' theorem.

<a id="priors"></a>
### **19. Choosing priors**

> **Idea:** with enough data, reasonable priors end up in the same place; with little data the prior matters, and that's honest, not a flaw.
>
> **Hook:** "An optimist and a sceptic start out disagreeing about a new drug. Do they agree after seeing the data?"
>
> **Predict first:** after 50 patients, how far apart will their posteriors still be?
>
> **Sections:**
>   - **Flat, weak, strong**: priors as pseudo-observations
>   - **Data overwhelms the prior**: two observers converge
>   - **Conjugate priors**: when the posterior stays in the prior's family (beta–binomial, gamma–Poisson, normal–normal), as a convenient shortcut
>   - **Bad priors**: zero probability can never be updated (Cromwell's rule)
>   - Uses, quiz
>
> **Widgets:**
>   - ★ Two observers: two priors you shape, shared data stream, both posteriors evolving with a "gap" readout
>   - Conjugate pairs table: pick a pair, see the update rule animate
>
> **Links:** builds on Updating beliefs, Beta, Gamma, Poisson.

<a id="credible-intervals"></a>
### **20. Credible intervals**

> **Idea:** a credible interval is a direct statement about the parameter ("95% probability it's in here, given the model"), unlike a confidence interval.
>
> **Hook:** "Can I just say there's a 95% chance the true click rate is in this interval?" (Only with a credible interval.)
>
> **Predict first:** for the button test, will the 95% credible and confidence intervals be wider, narrower or the same?
>
> **Sections:**
>   - **Reading off the posterior**: equal-tailed and highest-density intervals
>   - **Side by side with confidence intervals**: same numbers often, different meaning
>   - **Where they differ**: small samples, strong priors, near the edges
>   - **Answering the question you actually have**: P(B > A), P(effect > 1 hour)
>   - Uses, quiz
>
> **Widgets:**
>   - ★ Two intervals: one dataset, CI and credible interval drawn together; prior strength and n sliders show when they diverge
>   - Probability-of-claim: drag a threshold on the posterior to get P(effect > threshold)
>
> **Data:** button test, sleep trial.
>
> **Links:** builds on Confidence intervals, Updating beliefs.

<a id="model-comparison"></a>
### **21. Comparing models**

> **Idea:** Bayes factors weigh how well each model predicted the data, and automatically penalise models that could have predicted anything.
>
> **Hook:** "A friend's coin came up heads 9 times in 12. Fair coin, or trick coin?"
>
> **Predict first:** which model wins: "fair" or "any bias at all"?
>
> **Sections:**
>   - **Models make predictions**: each spreads its bets over possible data
>   - **The Bayes factor**: ratio of how well each bet paid off
>   - **The automatic Occam's razor**: flexible models spread themselves thin
>   - **Bayes factor vs p-value**: the same data can disagree (Lindley's paradox, lightly)
>   - Uses, quiz
>
> **Widgets:**
>   - ★ Prediction bars: each model's predicted distribution of heads as bars; the observed count highlighted; Bayes factor as a balance scale
>   - Occam demo: simple vs flexible model on growing data
>
> **Links:** builds on Likelihood, Updating beliefs, p-values. MacKay, ch. 28.

<a id="shrinkage"></a>
### **22. Shrinkage**

> **Idea:** when estimating many related things, pull each estimate toward the group average; groups borrow strength (hierarchical models / partial pooling).
>
> **Hook:** "After 45 at-bats in 1970, Roberto Clemente is hitting .400. Will it last?" (Efron & Morris, 1975: shrunk estimates beat raw averages for the rest of the season)
>
> **Predict first:** for each of 18 players, drag your guess for their end-of-season average; scoreboard vs raw and shrunk estimates.
>
> **Sections:**
>   - **No pooling, full pooling, partial pooling**
>   - **How much to shrink**: noisy groups shrink more
>   - **The hierarchical model**: a prior learned from the data
>   - **Everywhere**: hospital rankings, small-town cancer rates, school scores
>   - Uses, quiz
>
> **Widgets:**
>   - ★ Shrinkage slider: 18 raw averages as dots with arrows to the shrunk values; slider from none to full pooling; total error vs the rest-of-season truth
>   - Small-county map: highest and lowest rates are all small counties
>
> **Links:** builds on Updating beliefs, Choosing priors, What makes a good guess (bias–variance). Leads to Overfitting (regularisation is the same idea).

<a id="mcmc"></a>
### **23. MCMC**

> **Idea:** when you can't compute a posterior, you can explore it by a random walk that visits each region in proportion to its probability.
>
> **Hook:** "How do you map a landscape you can only feel one step at a time?"
>
> **Predict first:** after 200 steps, will the walker's histogram match the target? (Usually not yet.)
>
> **Sections:**
>   - **Why we need it**: posteriors with no formula
>   - **The Metropolis walk**: propose, compare heights, accept or stay
>   - **The histogram becomes the posterior**
>   - **Tuning**: step size, burn-in, stuck chains, multiple chains
>   - Uses, quiz
>
> **Widgets:**
>   - ★ Metropolis walker on a 2-D posterior landscape: trail, accept/reject flashes, histogram on the margins; step-size slider; a two-peak target to show it getting stuck
>   - Trace plots: good vs bad mixing
>
> **Links:** builds on Updating beliefs, Shrinkage (a model that needs MCMC). Metropolis et al. (1953).

<a id="prosecutors-fallacy"></a>
### **24. ⚠ The prosecutor's fallacy**

> **Idea:** P(evidence | innocent) is not P(innocent | evidence); confusing them can convict innocent people.
>
> **Hook:** the Sally Clark case (convicted 1999 on a "1 in 73 million" figure; overturned 2003). Treat with care and respect; it is a real family's tragedy.
>
> **Predict first:** "Given that 1 in 73 million, how likely is she innocent?" Slide an answer.
>
> **Sections:**
>   - **The number and what it claimed**
>   - **Mistake 1: independence** (two deaths in one family are not independent)
>   - **Mistake 2: flipping the conditional** (compare with the rival explanation's probability)
>   - **The defence attorney's fallacy** too (OJ Simpson case, briefly)
>   - **How to say it right**: likelihood ratios in court; the Royal Statistical Society's 2001 statement
>   - Uses, quiz
>
> **Widgets:**
>   - ★ Two-explanation weighing: both explanations as population grids, sized by how often each happens; the evidence filters both; compare survivors
>   - Independence check: probability of two events with and without a shared cause
>
> **Links:** builds on Bayes' theorem, Comparing models.

<a id="air-france-447"></a>
### **25. 📖 Finding Air France 447**

> **Idea (case study):** Bayesian search: combine every clue, including failed searches, into a probability map; then search where it's highest.
>
> **Hook:** "An airliner vanished over the Atlantic in 2009. Two years of searching found nothing. After a Bayesian reanalysis the wreck was found within about a week."
>
> **Predict first:** on a blank ocean grid, click where you'd search first.
>
> **Sections:**
>   - **The prior map**: last known position, flight dynamics, drift
>   - **Failed searches are data**: each search lowers its area (but not to zero)
>   - **The posterior map** and the overlooked detail (the beacon may have failed)
>   - **Search where the posterior is highest**
>   - What it teaches; quiz
>
> **Widgets:**
>   - ★ Search game: hidden wreck on a grid; reader allocates search effort each round; the map updates with each failure; compare with the Bayesian strategy's average time to find
>   - Beacon toggle: how a single assumption about the beacon reshapes the map
>
> **Data:** Stone, Keller, Kratzke & Strumpfer, *Statistical Science* (2014). Also mention USS Scorpion (1968).
>
> **Links:** recaps pages 17–23.

---

<a id="regression"></a>
## Relationships and regression

How one quantity moves with another, and how to tell when it really does. Every slope is
shown with its bootstrap and shuffle counterparts.

<a id="correlation"></a>
### **26. Correlation**

> **Idea:** one number for how tightly two things move together in a straight line, and everything that number can hide.
>
> **Hook:** "Guess the correlation." A quick scored game.
>
> **Predict first:** the whole opening is the guessing game; score tracked.
>
> **Sections:**
>   - **Guess the correlation**: calibrate your eye
>   - **What r measures**: products of z-scores, drawn as rectangles
>   - **What r hides**: Anscombe's quartet, curves, outliers, restricted range
>   - **r² and "variance explained"**
>   - **Correlation is not causation** (preview of page 31)
>   - Uses, quiz
>
> **Widgets:**
>   - ★ Guess-the-correlation game with streak and error history
>   - Drag points: add or move points and watch r jump
>
> **Data:** heights (parents vs children).
>
> **Links:** builds on Normal (z-scores). Line-up returns: which scatter has real correlation?

<a id="least-squares"></a>
### **27. Least squares**

> **Idea:** the best-fit line is the one that makes the squared errors as small as possible.
>
> **Hook:** "Draw the line that best fits these points." Then see how close you got.
>
> **Predict first:** drag your own line first; the page scores it.
>
> **Sections:**
>   - **Residuals**: the misses, drawn as vertical sticks
>   - **Squares**: literally drawn as squares; their total area is what we minimise
>   - **Why squares?** vs absolute errors (outlier sensitivity)
>   - **The slope is r × (sy / sx)**
>   - **The line passes through the means**
>   - Uses, quiz
>
> **Widgets:**
>   - ★ Line drawer: drag the line; residual squares grow and shrink; total area meter; "snap to best"
>   - Squares vs absolute: two fits on data with a draggable outlier
>
> **Data:** heights.
>
> **Links:** builds on Correlation, What makes a good guess.

<a id="regression-to-mean"></a>
### **28. ⚠ Regression to the mean**

> **Idea:** extreme results are partly luck, and luck doesn't repeat, so the next result tends to be less extreme.
>
> **Hook:** "Athletes on the cover of Sports Illustrated tend to have a worse season next. A jinx?" Also Galton: tall parents, slightly less tall children.
>
> **Predict first:** the top 10% scorers on test 1: will they average higher, equal or lower on test 2?
>
> **Sections:**
>   - **Skill + luck**: each score is both
>   - **Select the extremes, and the luck goes with them**
>   - **Galton's discovery**: where the word "regression" comes from
>   - **The trap**: "punishment works, praise backfires" (Kahneman's flight instructors); treatments that "work" on the sickest
>   - **The fix**: a control group
>   - Uses, quiz
>
> **Widgets:**
>   - ★ Two tests: skill and luck sliders; select the top or bottom group on test 1; watch them move toward the middle on test 2
>   - Galton plot with the 45° line and the regression line
>
> **Data:** heights.
>
> **Links:** builds on Least squares, Who's missing?. Galton (1886).

<a id="slope-inference"></a>
### **29. Is the slope real?**

> **Idea:** a fitted slope wobbles like any estimate; bootstrap it for an interval, shuffle it to test it.
>
> **Hook:** "Is this trend real, or a line drawn through noise?" (line-up of scatterplots with fitted lines)
>
> **Predict first:** guess the slope's 95% range before bootstrapping.
>
> **Sections:**
>   - **Bootstrap the line**: a fan of lines
>   - **Shuffle y**: the slope chance alone gives
>   - **The formula shortcut**: SE of the slope, t-test
>   - **Prediction vs confidence bands**: where the line is vs where the next point will be
>   - **Residual checks**: curves, funnels, outliers
>   - Uses, quiz
>
> **Widgets:**
>   - ★ Line fan: bootstrap lines accumulate as a translucent fan; switch to shuffle mode and watch flat-ish lines form the null
>   - Band explorer: confidence vs prediction bands with n slider
>
> **Data:** heights.
>
> **Links:** builds on Least squares, The bootstrap, Shuffling to test, Student's t.

<a id="multiple-regression"></a>
### **30. Multiple regression**

> **Idea:** a coefficient in multiple regression is the effect of one variable while holding the others fixed.
>
> **Hook:** "Ice-cream sales predict drownings. Should we ban ice cream?"
>
> **Predict first:** after adding temperature, what happens to the ice-cream coefficient?
>
> **Sections:**
>   - **Holding constant**: slicing the data by the third variable
>   - **A plane instead of a line**
>   - **Coefficients change when you add variables**, and why
>   - **Collinearity**: when two predictors tell the same story
>   - **Categorical predictors**: the button test as a regression
>   - Uses, quiz
>
> **Widgets:**
>   - ★ Plane fitter: rotatable 3-D scatter with a fitted plane; a "hold temperature fixed" slice shows the partial slope
>   - Add/remove predictors and watch coefficients move
>
> **Data:** heights (mother's and father's height as two predictors, plus sex of child).
>
> **Links:** builds on Is the slope real?, ANOVA (ANOVA is regression).

<a id="simpsons-paradox"></a>
### **31. ⚠ Simpson's paradox**

> **Idea:** a trend in the combined data can reverse inside every group, because a hidden variable drives both; correlation is not causation.
>
> **Hook:** "In 1973 Berkeley admitted 44% of male applicants and 35% of female. Yet department by department, women did as well or better." (Bickel, Hammel & O'Connell, 1975)
>
> **Predict first:** before splitting by department, guess whether the gap will stay, shrink or reverse.
>
> **Sections:**
>   - **The Berkeley data**: combined vs by department
>   - **The lurking variable**: department choice drives both
>   - **The reversal in pictures**: group lines vs overall line
>   - **Which answer is right?** It depends on the causal story (simple causal diagrams)
>   - **Randomisation breaks the link**: why trials beat observation
>   - Uses, quiz
>
> **Widgets:**
>   - ★ Group toggle: scatter or bar chart with a "split by group" switch; the overall trend and within-group trends drawn together; a slider controls how strongly the confounder drives both
>   - Causal diagram: tiny DAG where you choose arrows and see which comparison is fair
>
> **Links:** builds on Multiple regression, Who's missing?, the polio trial.

<a id="overfitting"></a>
### **32. Overfitting**

> **Idea:** a model that fits the past perfectly predicts the future badly; regularisation trades a little fit for much better prediction.
>
> **Hook:** "This curve passes through every data point. Why is it useless?"
>
> **Predict first:** as the polynomial degree increases, sketch what happens to the error on new data.
>
> **Sections:**
>   - **Underfit, just right, overfit**
>   - **Training vs test error**: the U-shaped curve
>   - **Cross-validation**: hold data out to keep yourself honest
>   - **Regularisation**: ridge and lasso as shrinkage (page 22 again)
>   - **Bias–variance one last time**
>   - Uses, quiz
>
> **Widgets:**
>   - ★ Degree slider: fit on training points, fresh test points appear; train/test error curves trace out; "new sample" button shows how wild high-degree fits are
>   - Penalty slider: coefficients shrink (lasso sends some to zero)
>
> **Links:** builds on Least squares, Multiple regression, Shrinkage, What makes a good guess, Forking paths (overfitting is p-hacking's cousin).

<a id="logistic-regression"></a>
### **33. Logistic regression**

> **Idea:** to predict yes/no outcomes, model the probability with an S-shaped curve that never leaves 0–1.
>
> **Hook:** "Hours studied, pass or fail. Draw a line through that?"
>
> **Predict first:** drag the S-curve's midpoint and steepness to fit the points before the computer does.
>
> **Sections:**
>   - **Why a straight line fails**: probabilities above 1
>   - **Odds and log-odds**: the logistic curve
>   - **Fitting by maximum likelihood**: the S-curve version of page 16
>   - **Coefficients as odds ratios**
>   - **Thresholds and errors**: the confusion matrix (page 9 again)
>   - Uses, quiz
>
> **Widgets:**
>   - ★ S-curve fitter: yes/no points as dots at 0 and 1; draggable curve; log-likelihood meter; "fit" button
>   - Threshold slider with a live confusion matrix
>
> **Data:** button test as a logistic regression (one predictor: colour).
>
> **Links:** builds on Bernoulli, Likelihood, Multiple regression, Errors and decisions.

<a id="glm"></a>
### **34. Generalised linear models**

> **Idea:** one framework covers counts, yes/no outcomes and positive amounts: pick a distribution, a link, and a linear predictor.
>
> **Hook:** "How many bikes will be rented tomorrow?" A straight line predicts negative rentals in winter.
>
> **Predict first:** will the spread of counts grow, shrink or stay constant as the average grows?
>
> **Sections:**
>   - **Three parts**: distribution, link, linear predictor
>   - **Poisson regression** for counts
>   - **Overdispersion**: when counts are too spread out, negative binomial
>   - **Gamma regression** for positive skewed amounts
>   - **The family tree**: linear and logistic as special cases
>   - Uses, quiz
>
> **Widgets:**
>   - ★ GLM builder: pick distribution and link; see the fitted curve with its spread band over the bike data
>   - Poisson vs negative binomial on overdispersed counts
>
> **Data:** UCI bike-sharing dataset (daily counts vs temperature).
>
> **Links:** builds on Logistic regression, Poisson, Negative binomial, Gamma.

<a id="challenger"></a>
### **35. 📖 The Challenger O-rings**

> **Idea (case study):** the data to predict the disaster existed on the night before the launch; looking at only part of it hid the pattern.
>
> **Hook:** "23 previous flights. A forecast near freezing, colder than any previous launch (the coldest was 53°F). Launch or wait?"
>
> **Predict first:** looking only at flights with O-ring damage (what the engineers looked at), is there a temperature trend?
>
> **Sections:**
>   - **The night of 27 January 1986**
>   - **The missing flights**: adding the zero-damage flights reveals the pattern (page 3)
>   - **Fit the curve**: logistic regression of damage on temperature (page 33)
>   - **Extrapolating to 31°F**: the uncertainty band (pages 29, 32)
>   - What it teaches; quiz
>
> **Widgets:**
>   - ★ Flight table toggle: show only damaged flights vs all flights; scatter and fitted logistic curve update; drag temperature to read off the predicted probability with a bootstrap band
>   - Bootstrap fan of logistic curves
>
> **Data:** Dalal, Fowlkes & Hoadley, *JASA* (1989); Rogers Commission report (1986). Tufte's critique as further reading.
>
> **Links:** recaps pages 3, 26–33.

---

<a id="capstones"></a>
## Capstones

<a id="two-lenses"></a>
### **36. Two lenses, one dataset**

> **Idea:** frequentist, Bayesian and regression methods answer subtly different questions about the same data; seeing them side by side shows what each one is really saying.
>
> **Hook:** "The button test: p = 0.18, yet P(orange is better) ≈ 0.91. Who's right?"
>
> **Predict first:** before the reveal, should the company switch to orange?
>
> **Sections:**
>   - **The frequentist answer**: shuffle test, p-value, confidence interval
>   - **The Bayesian answer**: posteriors, P(B > A), credible interval, expected loss of switching
>   - **The regression answer**: logistic regression with colour as a predictor (and what adding covariates would do)
>   - **They agree more than they argue**: what each number means, side by side
>   - **The decision**: costs, power, and "run it longer"
>   - Quiz
>
> **Widgets:**
>   - ★ Three panels on one dataset: change the counts once and all three analyses update together
>   - Decision dial: cost of switching vs benefit; recommended action under each lens
>
> **Data:** button test, then heights as a second example.
>
> **Links:** recaps Shuffling to test, p-values, Confidence intervals, Updating beliefs, Credible intervals, Logistic regression.

<a id="test-guide"></a>
### **37. A field guide to tests**

> **Idea:** which tool for which question: a map of the whole series, organised by what you want to know and what kind of data you have.
>
> **Hook:** "You have data and a question. Where do you start?"
>
> **Predict first:** a few quick scenarios; pick the tool before the guide answers.
>
> **Sections:**
>   - **By question**: is there a difference? how big? is there a relationship? which model?
>   - **By data type**: means, proportions, counts, rankings, yes/no
>   - **The shuffle always works**: the universal fallback
>   - **Named tests and their shuffle equivalents** (t, χ², F, Mann–Whitney, Fisher's exact…)
>   - **Checklist before you trust a result**: sample, power, forks, confounders
>   - Quiz
>
> **Widgets:**
>   - ★ Interactive decision tree: answer questions about your data and goal; lands on a card with the tool, its shuffle version and a link to the page
>   - Scenario quiz: 10 short real-world cases
>
> **Links:** every page in the series; companion to A Field Guide to Distributions. Ends the statistics series.

---

# Data science

<a id="dimred-conventions"></a>
## Dimensionality reduction: how these pages work

The statistics pages are about ways of reasoning under chance. These pages are about
**shape**: a dataset is a cloud of points, and most of what we do to it is move, squash or
redraw that cloud. The intuition is geometric, so it is taught by *watching space move* and
*moving it yourself*. Every rule in [Statistics: how every page works](#statistics-conventions)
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
