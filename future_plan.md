# Future Explainers: Data Science

Ideas for pages after the series in `plan.md`: Probability (built), Statistics (pages 1–37; 1–16 built, the Bayesian and regression pages still planned) and Dimensionality reduction (pages 38–46, built). When one of these is picked up, give it a full entry in `plan.md` and delete it here. `⚠` marks pitfall pages; `📖` marks case-study capstones.

## 1. Clustering
The rest of the old "Geometry & Dimensionality Reduction" list is built as pages 38–46 (projections and covariance, SVD, PCA, PCoA, the curse of dimensionality, t-SNE and UMAP, NMF and ICA).
- **Clustering: k-Means, GMMs & DBSCAN** — Voronoi cells, soft ellipses, and density islands

## 2. Machine Learning Mechanics
- **Gradient Descent & Optimization** — learning rate, momentum, Adam, saddle points
- **Ridge ($L_2$) vs. Lasso ($L_1$)** — circle vs. diamond constraint geometry (goes deeper than Overfitting, page 32, which introduces both)
- **Cross-Validation & Hyperparameter Tuning** — nested CV and complexity curves (page 32 introduces plain cross-validation)
- **Decision Trees** — greedy Gini/entropy axis splits in 2D
- **Bagging vs. Boosting** — variance averaging (Random Forests) vs. residual fitting
- **Margins, Kernels & SVMs** — support vectors and lifting inseparable data
- **Calibration & Proper Scoring Rules** — reliability curves, Brier score, log-loss
- **Neural Networks** — layer-by-layer space warping (reuses `assets/stage.js`)

## 3. Evaluation, Fairness & Pitfalls
- **Thresholds, ROC & Precision–Recall** — class imbalance traps
- **⚠ Data Leakage** — preprocessing before split, target/time leakage
- **Explainability: PDP, Permutation & SHAP** — correlated features and Shapley credit
- **Fairness & Metric Impossibility** — base-rate trade-offs across groups

## 4. Causal Inference & Experimentation
- **DAGs: Confounders, Mediators & Colliders** — how conditioning creates or removes bias (Simpson's paradox, page 31, has a tiny DAG)
- **A/B Testing in Practice** — peeking inflation, SRM, CUPED, novelty (peeking is first shown on Forking paths, page 14)
- **Propensity Scores, Matching & IPW** — balancing observational groups
- **Difference-in-Differences & Synthetic Control** — parallel trends and donor weights
- **Multi-Armed Bandits & Thompson Sampling** — explore vs. exploit (ties to Beta)

## 5. Time Series, Signals & Survival
- **Convolution & Smoothing Filters** — sliding kernels and causal vs. centered windows
- **Fourier Transform & Spectral Analysis** — frequency decomposition and aliasing
- **Autocorrelation & Stationarity** — ACF/PACF and `⚠` spurious random-walk regressions
- **⚠ Walk-Forward vs. Random Splits** — temporal leakage in forecasting
- **Survival Analysis & Censoring** — Kaplan–Meier curves and hazard rates

## 6. Information, Embeddings & Drift
- **Entropy, Cross-Entropy & KL Divergence** — encoding cost across trees, loss, and drift
- **Vector Embeddings & Nearest Neighbors** — cosine vs. dot product and ANN trade-offs
- **Distribution Shift & Model Drift** — covariate, label, and concept drift

## 7. Capstones (`📖`)
- **📖 The Netflix Prize** — sparse SVD, regularization, and ensembling
- **📖 Google Flu Trends (`⚠`)** — high-dimensional overfitting and concept drift
- **📖 Ad Auctions & Bandit Logging** — selection bias, propensity reweighting, explore–exploit
