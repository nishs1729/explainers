/*
 * The list of every explainer. The home page, the top bar and the
 * previous/next links on each page are all built from this file.
 *
 * Keep the part after "window.EXPLAINERS =" valid JSON (double-quoted keys,
 * no trailing commas, no comments): tools/check.py and tools/thumbs.py read it.
 *
 * categories[].topics   every explainer in the category, in display order
 *   id        short name, unique across the site
 *   path      relative to the site root
 *   short     short label for series steps and compact lists
 *   preview   how tools/thumbs.py makes the card image: the element to
 *             capture and buttons to click first so it has something to show
 * categories[].series   topics meant to be read in order (optional); a topic
 *             not listed in any series is shown as standalone
 */
window.EXPLAINERS = {
  "site": {
    "title": "Explainers",
    "tagline": "Interactive, visual introductions to ideas worth understanding properly.",
    "repo": "https://github.com/nishs1729/explainers"
  },
  "categories": [
    {
      "id": "probability",
      "title": "Probability",
      "blurb": "Randomness you can poke at: every distribution is built from simulations running live in your browser.",
      "series": [
        {
          "id": "distributions",
          "title": "Probability distributions",
          "blurb": "From a single coin flip to counting events and waiting for them, in steps and in continuous time, to the bell curve and its squares, a distribution for an unknown probability, the laws of the largest values and the heavy tails of power laws, ending with a field guide to all the rest. Each one builds on the last.",
          "topics": ["bernoulli", "binomial", "geometric", "exponential", "poisson", "negative-binomial", "normal", "gamma", "chi-square", "beta", "extreme-values", "power-laws", "field-guide"]
        }
      ],
      "topics": [
        {
          "id": "bernoulli",
          "title": "The Bernoulli Distribution",
          "short": "Bernoulli",
          "path": "probability/bernoulli.html",
          "summary": "One try, two outcomes. The simplest random experiment, and the building block for everything after it.",
          "tags": ["coin flip", "expected value", "variance", "maximum likelihood"],
          "preview": { "select": "#seesaw", "click": [] }
        },
        {
          "id": "binomial",
          "title": "The Binomial Distribution",
          "short": "Binomial",
          "path": "probability/binomial.html",
          "summary": "Repeat a yes/no experiment n times and count the yeses: Pascal's triangle, the Galton board and confidence intervals.",
          "tags": ["counting", "Pascal's triangle", "normal approximation", "confidence interval", "hypothesis test"],
          "preview": { "select": ".hero-play", "click": ["#heroMany", "#heroMany", "#heroMany"] }
        },
        {
          "id": "geometric",
          "title": "The Geometric Distribution",
          "short": "Geometric",
          "path": "probability/geometric.html",
          "summary": "How many tries until it works? Waiting for the first success, why nothing is ever due, and collecting a full set of stickers.",
          "tags": ["waiting time", "memoryless", "first success", "coupon collector", "gambler's fallacy"],
          "preview": { "select": ".hero-play", "click": ["#heroMany", "#heroMany", "#heroMany"] }
        },
        {
          "id": "exponential",
          "title": "The Exponential Distribution",
          "short": "Exponential",
          "path": "probability/exponential.html",
          "summary": "How long until the next one? Waiting times, memorylessness, the bus paradox and races between clocks.",
          "tags": ["waiting time", "memoryless", "Poisson process", "inspection paradox", "survival"],
          "preview": { "select": ".hero-play", "click": ["#heroMany"] }
        },
        {
          "id": "poisson",
          "title": "The Poisson Distribution",
          "short": "Poisson",
          "path": "probability/poisson.html",
          "summary": "How many? Counts of rare events, from horse kicks and flying bombs to the illusion that randomness is evenly spread.",
          "tags": ["counting", "rare events", "overdispersion", "chi-square", "clustering"],
          "preview": { "select": "#heroField", "click": ["#heroMany", "#heroMany"] }
        },
        {
          "id": "negative-binomial",
          "title": "The Negative Binomial Distribution",
          "short": "Negative binomial",
          "path": "probability/negative-binomial.html",
          "summary": "Waiting for the r-th success, and the go-to model when counts vary more than a Poisson allows.",
          "tags": ["overdispersion", "gamma–Poisson mixture", "waiting time", "dispersion", "model fitting"],
          "preview": { "select": ".hero-play", "click": ["#heroMany", "#heroMany", "#heroMany"] }
        },
        {
          "id": "normal",
          "title": "The Normal Distribution",
          "short": "Normal",
          "path": "probability/normal.html",
          "summary": "Add up almost anything and you get a bell: the central limit theorem, z-scores, the square-root law, and where the bell fails.",
          "tags": ["central limit theorem", "bell curve", "z-score", "standard error", "lognormal"],
          "preview": { "select": ".hero-play", "click": ["#heroMany", "#heroMany"] }
        },
        {
          "id": "gamma",
          "title": "The Gamma Distribution",
          "short": "Gamma",
          "path": "probability/gamma.html",
          "summary": "How long until the k-th event? Sums of exponential waits, the Poisson link, the gamma function and the go-to model for an uncertain rate.",
          "tags": ["waiting time", "Erlang", "gamma function", "conjugate prior", "chi-square"],
          "preview": { "select": ".hero-play", "click": ["#heroMany", "#heroMany", "#heroMany"] }
        },
        {
          "id": "chi-square",
          "title": "The Chi-Square Distribution",
          "short": "Chi-square",
          "path": "probability/chi-square.html",
          "summary": "Square some normal numbers and add them up: degrees of freedom, distances in many dimensions, the chi distribution and the spread of a sample.",
          "tags": ["sum of squares", "degrees of freedom", "Rayleigh", "sample variance", "high dimensions"],
          "preview": { "select": ".hero-play", "click": ["#heroMany", "#heroMany"] }
        },
        {
          "id": "beta",
          "title": "The Beta Distribution",
          "short": "Beta",
          "path": "probability/beta.html",
          "summary": "A distribution for an unknown probability: its many shapes, the k-th smallest of n random points, ratios of gammas, and learning a coin's bias from flips.",
          "tags": ["proportion", "order statistics", "beta function", "conjugate prior", "PERT"],
          "preview": { "select": ".hero-play", "click": ["#heroMany", "#heroMany"] }
        },
        {
          "id": "extreme-values",
          "title": "Extreme Value Distributions",
          "short": "Extreme values",
          "path": "probability/extreme-values.html",
          "summary": "The largest and smallest of many values: Gumbel, Fréchet and Weibull, the weakest link, and why a 100-year flood is not once a century.",
          "tags": ["maximum", "Gumbel", "Weibull", "return period", "generalized Pareto"],
          "preview": { "select": ".hero-play", "click": ["#heroMany", "#heroMany"] }
        },
        {
          "id": "power-laws",
          "title": "Power Laws",
          "short": "Power laws",
          "path": "probability/power-laws.html",
          "summary": "When size breeds size there is no typical value: Pareto and Zipf, the log–log trap, the rich get richer, and averages that never settle.",
          "tags": ["Pareto", "Zipf", "heavy tails", "preferential attachment", "80/20 rule"],
          "preview": { "select": ".hero-play", "click": ["#heroMany"] }
        },
        {
          "id": "field-guide",
          "title": "A Field Guide to Distributions",
          "short": "Field guide",
          "path": "probability/field-guide.html",
          "summary": "Short live cards for two dozen less common distributions, sorted by how they arise, with a map of how every distribution in the series connects.",
          "tags": ["family map", "lognormal", "Cauchy", "von Mises", "random matrices"],
          "preview": { "select": "#familyMap", "click": [] }
        }
      ]
    },
    {
      "id": "statistics",
      "title": "Statistics",
      "blurb": "From data back to the world that made it. Every idea is shown first by simulating chance in your browser, before any formula.",
      "series": [
        {
          "id": "learning-from-data",
          "title": "Learning from data",
          "blurb": "Could chance alone have done this? Starting from line-ups and coin streaks, the series builds the tools for answering that question: sampling, estimation, resampling, tests, intervals and power, ending with the 1954 polio vaccine trial.",
          "topics": ["is-it-real", "sampling-distributions", "selection-bias", "estimation", "bootstrap", "permutation-tests", "p-values", "confidence-intervals", "errors", "power", "student-t", "chi-square-tests", "anova", "forking-paths", "polio-trial"]
        },
        {
          "id": "bayesian-inference",
          "title": "Bayesian inference",
          "blurb": "Probability as a degree of belief, updated by data. It starts from likelihood, the idea the classical tests and Bayesian methods share.",
          "topics": ["likelihood", "bayes-theorem", "updating-beliefs", "choosing-priors", "credible-intervals", "model-comparison", "shrinkage", "mcmc", "prosecutors-fallacy", "air-france-447"]
        },
        {
          "id": "regression",
          "title": "Relationships and regression",
          "blurb": "How one quantity moves with another, and how to tell when it really does. Every slope is shown with its bootstrap and shuffle counterparts.",
          "topics": ["correlation", "least-squares", "regression-to-mean", "slope-inference", "multiple-regression", "simpsons-paradox", "overfitting", "logistic-regression", "glm", "challenger"]
        }
      ],
      "topics": [
        {
          "id": "is-it-real",
          "title": "Is That Pattern Real?",
          "short": "Is it real?",
          "path": "statistics/is-it-real.html",
          "summary": "Chance draws convincing trends, streaks and gaps. Spot the real plot in a line-up, try to fake a coin, and meet the three datasets the series keeps coming back to.",
          "tags": ["line-up", "noise", "streaks", "shuffling", "Galton"],
          "preview": { "select": "#heroLU", "click": [] }
        },
        {
          "id": "sampling-distributions",
          "title": "Sampling Distributions",
          "short": "Sampling",
          "path": "statistics/sampling-distributions.html",
          "summary": "Any number computed from a sample is itself random. Run polls, feed a sample machine, and watch the standard error shrink as σ/√n.",
          "tags": ["standard error", "σ/√n", "polls", "central limit theorem", "SD vs SE"],
          "preview": { "select": "#heroPlay", "click": ["#heroMany"] }
        },
        {
          "id": "selection-bias",
          "title": "Who’s Missing?",
          "short": "Who’s missing?",
          "path": "statistics/selection-bias.html",
          "summary": "A biased sample stays wrong however big it gets. Armor a bomber from the holes on the planes that came back, and watch 2.3 million ballots lose to 1,000 random voters.",
          "tags": ["selection bias", "survivorship bias", "nonresponse", "Literary Digest", "Abraham Wald"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroLost"] }        },
        {
          "id": "estimation",
          "title": "What Makes a Good Guess",
          "short": "Good guesses",
          "path": "statistics/estimation.html",
          "summary": "Estimate how many tanks the enemy built from a few serial numbers, then race recipes in a tank factory to see bias, variance, mean squared error, robustness and consistency.",
          "tags": ["estimator", "bias", "variance", "mean squared error", "German tank problem"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip"] }
        },
        {
          "id": "bootstrap",
          "title": "The Bootstrap",
          "short": "Bootstrap",
          "path": "statistics/bootstrap.html",
          "summary": "One sample, no formula for the median: resample your own data with replacement to see how much an estimate wobbles, check it against s/√n, and watch where it fails.",
          "tags": ["bootstrap", "resampling", "standard error", "percentile interval", "Efron"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "permutation-tests",
          "title": "Shuffling to Test",
          "short": "Shuffling",
          "path": "statistics/permutation-tests.html",
          "summary": "If the groups don't matter, shuffling the labels changes nothing. Taste tea like Fisher's lady, shuffle the button test, and flip all 1,024 signs of the sleep trial.",
          "tags": ["permutation test", "randomization", "lady tasting tea", "sign flip", "Fisher"],
          "preview": { "select": "#heroPlay", "click": ["#heroAll4"] }
        },
        {
          "id": "p-values",
          "title": "p-values",
          "short": "p-values",
          "path": "statistics/p-values.html",
          "summary": "How surprising the data would be if chance alone were at work, and not the chance that it is. Watch p-values rain down flat under no effect, pile up near 0 with one, and catch the classic misreadings.",
          "tags": ["p-value", "significance", "misreadings", "power", "ASA statement"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "confidence-intervals",
          "title": "Confidence Intervals",
          "short": "Intervals",
          "path": "statistics/confidence-intervals.html",
          "summary": "What the ± in a poll promises: watch 100 intervals rain down and about 5 miss, see why widths shrink like 1/√n, how intervals and tests agree, and where the simple interval breaks.",
          "tags": ["confidence interval", "margin of error", "coverage", "Wilson interval", "1.96"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "errors",
          "title": "Errors and Decisions",
          "short": "Errors",
          "path": "statistics/errors.html",
          "summary": "Play quality inspector for 50 batches, then see your false alarms and misses on the trade-off curve: moving the cutoff swaps one mistake for the other, and the costs decide where it belongs.",
          "tags": ["type I error", "type II error", "false alarm", "alpha", "decision threshold"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip"] }
        },
        {
          "id": "power",
          "title": "Power and Sample Size",
          "short": "Power",
          "path": "statistics/power.html",
          "summary": "Why the button test found nothing: run 100 tests at 1,000 visitors per button and only about 27 catch a real lift. Trace power curves, plan a study, and watch underpowered winners exaggerate.",
          "tags": ["power", "sample size", "type II error", "winner's curse", "type M error"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "student-t",
          "title": "Student’s t",
          "short": "Student’s t",
          "path": "statistics/student-t.html",
          "summary": "Why samples of 3 land beyond ±3 one time in ten when the bell curve says three in a thousand: a wobbly s, Gosset’s fix at Guinness, degrees of freedom, and the t-test checked against 1,024 sign flips.",
          "tags": ["t distribution", "t-test", "degrees of freedom", "Gosset", "small samples"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "chi-square-tests",
          "title": "Chi-Square Tests",
          "short": "Chi-square tests",
          "path": "statistics/chi-square-tests.html",
          "summary": "Why a fair die rolled 60 times keeps every face between 8 and 12 only 1 time in 13: observed vs expected cell by cell, a fair-or-loaded die game, the button test as a table (χ² = z²), Mendel’s too-good peas, and when to trust the exact shuffle instead.",
          "tags": ["chi-square test", "goodness of fit", "contingency table", "Mendel", "Fisher's exact test"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "anova",
          "title": "ANOVA",
          "short": "ANOVA",
          "path": "statistics/anova.html",
          "summary": "Five fertilizers, five plots each: why ten t-tests on pure noise cry wolf 29% of the time, F as between-group over within-group spread with a drag-the-averages spreader, PlantGrowth checked against the shuffle, and which groups really differ.",
          "tags": ["ANOVA", "F distribution", "multiple comparisons", "Tukey", "Fisher"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "forking-paths",
          "title": "The Garden of Forking Paths",
          "short": "Forking paths",
          "path": "statistics/forking-paths.html",
          "summary": "How a Beatles song “made” students younger at p = .040: 20 tests on noise, Bonferroni and false discovery rates, peeking until it works, and a p-hacking sandbox with 486 paths whose discoveries vanish on fresh data.",
          "tags": ["p-hacking", "multiple testing", "false discovery rate", "pre-registration", "replication"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "polio-trial",
          "title": "The 1954 Polio Vaccine Trial",
          "short": "Polio trial",
          "path": "statistics/polio-trial.html",
          "summary": "A case study of the 1.8-million-child Salk vaccine trial: why vaccinating volunteers understated the effect (29 vs 42 cases prevented per 100,000), a trial simulator, the shuffle test, intervals and why rare outcomes need enormous trials.",
          "tags": ["randomized trial", "case study", "selection bias", "placebo", "Salk"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "likelihood",
          "title": "Likelihood",
          "short": "Likelihood",
          "path": "statistics/likelihood.html",
          "summary": "The probability formula read backwards: fix the data and score every possible coin. Build the likelihood curve flip by flip, see its width become the standard error, fit the horse kicks, find why the tank estimate runs low, and follow the two roads to likelihood-ratio tests and Bayes.",
          "tags": ["maximum likelihood", "MLE", "Fisher information", "likelihood ratio", "Fisher"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "bayes-theorem",
          "title": "Bayes’ Theorem",
          "short": "Bayes’ theorem",
          "path": "statistics/bayes-theorem.html",
          "summary": "A 99% accurate test, a positive result, and a 2% chance you are ill. Follow 100,000 simulated people through the test, flip the conditional with a Bayes box, watch the same result change meaning from screening to clinic, and test again.",
          "tags": ["Bayes", "base rate", "conditional probability", "natural frequencies", "screening", "likelihood ratio"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "updating-beliefs",
          "title": "Updating Beliefs",
          "short": "Updating beliefs",
          "path": "statistics/updating-beliefs.html",
          "summary": "Belief about a rate is a curve, and data reshapes it. Paint a prior, keep the simulated cafés whose reviews match, multiply prior by likelihood one review at a time, meet the beta–binomial shortcut, and find a 91% chance the orange button is better.",
          "tags": ["Bayesian updating", "prior", "posterior", "beta-binomial", "conjugate prior"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "choosing-priors",
          "title": "Choosing Priors",
          "short": "Choosing priors",
          "path": "statistics/choosing-priors.html",
          "summary": "An optimist and a skeptic watch the same patients. Read a prior as pretend data, watch two beliefs converge as data piles up, meet the conjugate pairs, and see why a prior that rules something out can never learn it.",
          "tags": ["prior", "conjugate prior", "Cromwell's rule", "sensitivity", "pseudo-observations"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "credible-intervals",
          "title": "Credible Intervals",
          "short": "Credible intervals",
          "path": "statistics/credible-intervals.html",
          "summary": "A 95% credible interval says what people wish a confidence interval said. Read intervals off a posterior two ways, set them beside confidence intervals, watch what each 95% really promises, and ask the posterior the question you actually have.",
          "tags": ["credible interval", "highest density interval", "confidence interval", "posterior probability", "Bayesian vs frequentist"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "model-comparison",
          "title": "Comparing Models",
          "short": "Comparing models",
          "path": "statistics/model-comparison.html",
          "summary": "Fair coin or trick coin? Each model bets on the data before it arrives, and the Bayes factor compares the payouts. Watch flexible models spread their bets thin, turn evidence into belief, and see a Bayes factor and a p-value disagree.",
          "tags": ["Bayes factor", "model comparison", "Occam's razor", "marginal likelihood", "Lindley's paradox"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "shrinkage",
          "title": "Shrinkage",
          "short": "Shrinkage",
          "path": "statistics/shrinkage.html",
          "summary": "Clemente hit .400 in his first 45 at-bats of 1970. Pull every hot and cold start toward the group's average and the total error of the forecasts falls 3.5-fold. See why noisy estimates shrink more, how a prior can be learned from the data, and why small counties top every map.",
          "tags": ["shrinkage", "partial pooling", "hierarchical model", "James–Stein estimator", "empirical Bayes"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "mcmc",
          "title": "MCMC",
          "short": "MCMC",
          "path": "statistics/mcmc.html",
          "summary": "How do you map a landscape you can only feel one step at a time? A walker that compares two heights and sometimes steps downhill ends up visiting each region in proportion to its probability. Watch 200 steps fail, 20,000 succeed, and a chain get stuck on one of two hills.",
          "tags": ["MCMC", "Metropolis", "posterior", "sampling", "R-hat"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "prosecutors-fallacy",
          "title": "The Prosecutor’s Fallacy",
          "short": "Prosecutor’s fallacy",
          "path": "statistics/prosecutors-fallacy.html",
          "summary": "Sally Clark was convicted in 1999 after a jury heard that two cot deaths in a family like hers happen once in 73 million. Why that number was wrong, why it was not the chance she was innocent, and how to weigh two rival explanations side by side.",
          "tags": ["prosecutor's fallacy", "conditional probability", "likelihood ratio", "independence", "defense attorney's fallacy"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "air-france-447",
          "title": "Finding Air France 447",
          "short": "Finding Air France 447",
          "path": "statistics/air-france-447.html",
          "summary": "An airliner vanished over the Atlantic in 2009, and three undersea searches found nothing. Build the probability map that found it in a week: blend the clues, let every failed search fade its area by Bayes’ rule, question the beacons, then race Bayes against your own search.",
          "tags": ["Bayesian search", "case study", "posterior", "likelihood", "search theory"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "correlation",
          "title": "Correlation",
          "short": "Correlation",
          "path": "statistics/correlation.html",
          "summary": "How good is your eye? Guess the correlation in random clouds and track your streak, then see r as an average of z-score rectangles, why Anscombe's four datasets all score 0.82, and why Galton's r = 0.48 cuts the spread of sons' heights by only 12%.",
          "tags": ["correlation", "scatterplots", "r-squared", "Anscombe", "Galton"],
          "preview": { "select": "#heroPlay", "click": ["#heroGo"] }
        },
        {
          "id": "least-squares",
          "title": "Least squares",
          "short": "Least squares",
          "path": "statistics/least-squares.html",
          "summary": "Draw the line that best fits 20 of Galton's families, then see your score. Each miss becomes a literal square; the best line has the least total area. Watch one stray point drag it, and see why its slope, 0.71, is r × sy/sx.",
          "tags": ["regression", "residuals", "least squares", "outliers", "Galton"],
          "preview": { "select": "#heroPlay", "click": ["#heroGo"] }
        },
        {
          "id": "regression-to-mean",
          "title": "Regression to the mean",
          "short": "Regression to the mean",
          "path": "statistics/regression-to-mean.html",
          "summary": "The top 10% on one test score lower on the next, with no one getting worse. Pick the extremes and you pick their luck too. Galton saw it in 1886: tall parents' sons kept only about two-thirds of the lead. See why praise seems to backfire.",
          "tags": ["regression to the mean", "Galton", "control group", "skill and luck", "selection"],
          "preview": { "select": "#heroPlay", "click": ["#heroDown"] }
        },
        {
          "id": "slope-inference",
          "title": "Is the slope real?",
          "short": "Is the slope real?",
          "path": "statistics/slope-inference.html",
          "summary": "Is a trend real or a line through noise? Spot Galton's real sons among 19 shuffled decoys, watch bootstrap lines fan out to a 0.3–1.2 range for a 0.70 slope, see shuffles give p ≈ 0.011, and learn why prediction bands never shrink below ±4.5 inches.",
          "tags": ["regression", "bootstrap", "permutation test", "confidence bands", "residuals"],
          "preview": { "select": "#heroPlay", "click": ["#heroGo"] }
        },
        {
          "id": "multiple-regression",
          "title": "Multiple regression",
          "short": "Multiple regression",
          "path": "statistics/multiple-regression.html",
          "summary": "Ice cream sales predict drownings at 0.13 per thousand cones. Hold temperature fixed and it falls to 0.006. Turn a fitted plane in 3-D, slice it, toggle Galton's parents and sex in and out, and watch collinearity smear two coefficients along a diagonal.",
          "tags": ["regression", "confounding", "partial slopes", "collinearity", "dummy variables"],
          "preview": { "select": "#heroPlay", "click": ["#heroGo"] }
        },
        {
          "id": "simpsons-paradox",
          "title": "Simpson's paradox",
          "short": "Simpson's paradox",
          "path": "statistics/simpsons-paradox.html",
          "summary": "Berkeley, 1973: men admitted at 44%, women at 35%. Split by department and the gap vanishes, even tilts toward women. Split data by group, slide a lurking variable until the trend flips, draw causal arrows, and watch coin-flip trials land on the truth.",
          "tags": ["Simpson's paradox", "confounding", "causal diagrams", "randomization", "Berkeley admissions"],
          "preview": { "select": "#heroPlay", "click": ["#heroGo"] }
        },
        {
          "id": "overfitting",
          "title": "Overfitting",
          "short": "Overfitting",
          "path": "statistics/overfitting.html",
          "summary": "A curve through all 12 noisy points has zero training error and is nearly useless for prediction. Sketch the error on new data, then watch it trace a U as the degree rises, and see how cross-validation, ridge and the lasso keep a model honest.",
          "tags": ["overfitting", "cross-validation", "regularization", "lasso", "bias-variance"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "logistic-regression",
          "title": "Logistic regression",
          "short": "Logistic regression",
          "path": "statistics/logistic-regression.html",
          "summary": "Hours studied, pass or fail: a straight line promises a 150% chance. Drag an S-curve to fit 20 students, watch maximum likelihood climb to the best one (1.50 per hour, odds ×4.5), then slide a threshold and count the errors.",
          "tags": ["logistic regression", "odds ratio", "maximum likelihood", "classification", "confusion matrix"],
          "preview": { "select": "#heroPlay", "click": ["#heroGo"] }
        },
        {
          "id": "glm",
          "title": "Generalized linear models",
          "short": "Generalized linear models",
          "path": "statistics/glm.html",
          "summary": "A straight line through 731 days of bike rentals forecasts −40 riders on the coldest day and assumes every day wobbles equally. Pick a distribution, a link and a linear predictor: Poisson's band leaves 95% of days outside, negative binomial fits.",
          "tags": ["Poisson regression", "overdispersion", "negative binomial", "link functions", "bike sharing"],
          "preview": { "select": "#heroPlay", "click": ["#heroGrow"] }
        },
        {
          "id": "challenger",
          "title": "The Challenger O-rings",
          "short": "The Challenger O-rings",
          "path": "statistics/challenger.html",
          "summary": "The night before Challenger launched, the flights with O-ring damage showed no link to temperature (r = 0.02). Add the 16 undamaged flights, all at 66°F or warmer, and a logistic fit gives 94% at 53°F, with a bootstrap fan for the 31°F forecast.",
          "tags": ["logistic regression", "selection bias", "bootstrap", "extrapolation", "case study"],
          "preview": { "select": "#heroPlay", "click": ["#heroGo"] }
        },
        {
          "id": "two-lenses",
          "title": "Two lenses, one dataset",
          "short": "Two lenses, one dataset",
          "path": "statistics/two-lenses.html",
          "summary": "Orange beat gray 64 clicks to 50. One analyst says p = 0.18, not significant; another says orange is 91% likely to be better. Run the shuffle test, the Bayesian update and the regression on the same 2,000 visitors, see why they nearly agree, then decide.",
          "tags": ["A/B testing", "p-value", "posterior", "logistic regression", "decisions"],
          "preview": { "select": "#heroPlay", "click": ["#heroGo"] }
        },
        {
          "id": "test-guide",
          "title": "A field guide to tests",
          "short": "A field guide to tests",
          "path": "statistics/test-guide.html",
          "summary": "You have data and a question. Which test? Answer two or three questions and land on one of 23 tools, watch six named tests turn out to be the same shuffle, see useless trials pass as discoveries one time in four, then try ten real-world cases.",
          "tags": ["choosing a test", "permutation test", "Mann–Whitney", "Fisher’s exact test", "checklist"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip"] }
        }
      ]
    },
    {
      "id": "data-science",
      "title": "Data science",
      "blurb": "Data with many columns is a cloud of points in many dimensions. These pages are about its shape: watch space move, then move it yourself.",
      "series": [
        {
          "id": "dimensionality-reduction",
          "title": "Dimensionality reduction",
          "blurb": "The geometry needed to see high-dimensional data (matrices as motions, covariance as a shape, SVD as rotate-stretch-rotate), then the main ways of flattening a cloud into a picture: PCA, PCoA, t-SNE and UMAP, NMF and ICA, ending with DNA that draws the map of Europe.",
          "topics": ["transformations", "covariance", "svd", "pca", "pcoa", "curse-of-dimensionality", "tsne-umap", "nmf-ica", "genes-mirror-geography"]
        }
      ],
      "topics": [
        {
          "id": "transformations",
          "title": "Matrices as Transformations",
          "short": "Transformations",
          "path": "data-science/transformations.html",
          "summary": "Four numbers move every point of the plane at once: two arrows that decide everything, a gallery of moves, area and the determinant, why order matters, why a flattened plane can’t be unflattened, and a 3-D cube casting its shadow.",
          "tags": ["linear algebra", "matrix", "determinant", "inverse", "projection"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "covariance",
          "title": "Projections and Covariance",
          "short": "Covariance",
          "path": "data-science/covariance.html",
          "summary": "Turn a torch across Galton’s heights and watch the shadow grow and shrink: the dot product as a shadow, the covariance matrix as a recipe for every shadow, ellipses as stretched circles of noise, whitening and the Mahalanobis distance, and why units change the shape.",
          "tags": ["covariance", "dot product", "projection", "Mahalanobis distance", "whitening"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "svd",
          "title": "Eigenvectors and SVD",
          "short": "SVD",
          "path": "data-science/svd.html",
          "summary": "Every matrix is a turn, a stretch and another turn. Sweep for the directions a matrix doesn’t turn, watch a circle become an ellipse, play A = UΣVᵀ step by step, and rebuild a portrait of Galton layer by layer from 16% of its numbers.",
          "tags": ["eigenvector", "eigenvalue", "SVD", "low-rank approximation", "compression"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroGo"] }
        },
        {
          "id": "pca",
          "title": "Principal Component Analysis",
          "short": "PCA",
          "path": "data-science/pca.html",
          "summary": "Turn a cloud of penguins to the flat view that shows the most: the best line keeps the most spread and loses the least (Pythagoras), why PCA is not regression, the scree plot, why grams wreck it, reading a biplot, and rebuilding handwritten digits from eigen-digits.",
          "tags": ["PCA", "principal components", "scree plot", "biplot", "standardising"],
          "preview": { "select": "#heroPlay", "click": ["#heroKeep", "#heroPCA"] }
        },
        {
          "id": "pcoa",
          "title": "PCoA and Multidimensional Scaling",
          "short": "PCoA",
          "path": "data-science/pcoa.html",
          "summary": "Draw a map from nothing but a table of distances: springs and stress, how double centring turns distances into coordinates, why PCoA equals PCA on straight-line distances, how the choice of distance changes the picture, why the globe can’t be laid flat, and non-metric MDS, which needs only the order.",
          "tags": ["PCoA", "multidimensional scaling", "Bray–Curtis", "Procrustes", "Shepard plot"],
          "preview": { "select": "#heroPlay", "click": ["#heroGo"] }
        },
        {
          "id": "curse-of-dimensionality",
          "title": "The Curse of Dimensionality",
          "short": "Curse of dimensionality",
          "path": "data-science/curse-of-dimensionality.html",
          "summary": "An orange in 100 dimensions is almost all peel: bell-shaped clouds that live in a thin shell, boxes that are all corners, distances that bunch up until nearest means nothing, why real data like handwritten digits escapes, and random projections that keep distances anyway.",
          "tags": ["curse of dimensionality", "nearest neighbors", "concentration of measure", "random projection", "Johnson–Lindenstrauss"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip"] }
        },
        {
          "id": "tsne-umap",
          "title": "t-SNE and UMAP",
          "short": "t-SNE and UMAP",
          "path": "data-science/tsne-umap.html",
          "summary": "Maps that keep each point’s neighbours and let everything else go: why a flat shadow smears, perplexity and heavy-tailed bumps, a live t-SNE playground, why cluster sizes and gaps mean almost nothing, a noise line-up, the perplexity dial, and UMAP’s two dials.",
          "tags": ["t-SNE", "UMAP", "perplexity", "nearest neighbors", "embedding"],
          "preview": { "select": "#heroPlay > .side", "click": [] }
        },
        {
          "id": "nmf-ica",
          "title": "NMF and ICA",
          "short": "NMF and ICA",
          "path": "data-science/nmf-ica.html",
          "summary": "Pull two voices apart from two microphone mixes, and find the strokes handwritten digits are built from: recipes and ingredients, parts that only add, the mixing matrix as a slanted square, whitening and one last turn, and why mixing makes things normal.",
          "tags": ["NMF", "ICA", "blind source separation", "cocktail party", "kurtosis"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip"] }
        },
        {
          "id": "genes-mirror-geography",
          "title": "Genes Mirror Geography",
          "short": "Genes mirror geography",
          "path": "data-science/genes-mirror-geography.html",
          "summary": "PCA of 1,387 Europeans’ DNA draws the map of Europe. A case study: turn the components onto the map, grow the pattern in a world of villages, see why component maps show waves without any history, and how the choice of who is sampled moves the axes.",
          "tags": ["PCA", "population genetics", "Procrustes", "isolation by distance", "sampling", "case study"],
          "preview": { "select": "#heroPlay", "click": ["#heroSkip", "#heroTurn"] }
        }
      ]
    }
  ]
};
