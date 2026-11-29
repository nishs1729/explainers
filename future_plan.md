# Future Explainers: Data Science

Follows on from the Probability and Statistics series in `plan.md` (which already cover distributions, frequentist/Bayesian inference, correlation, OLS, overfitting, and GLMs). `⚠` marks pitfall pages; `📖` marks case-study capstones.

## 1. Geometry & Dimensionality Reduction
- **Projections, Dot Products & Covariance** — subspace projection and covariance ellipsoids
- **Eigenvectors & SVD** — unit-circle warping and rank-$k$ matrix compression
- **PCA** — maximum variance = minimum reconstruction error
- **Curse of Dimensionality & Distance Metrics** — Euclidean vs. cosine vs. Mahalanobis; hypersphere shells
- **t-SNE & UMAP** — local vs. global distortion (`⚠` reading clusters out of noise)
- **Clustering: k-Means, GMMs & DBSCAN** — Voronoi cells, soft ellipses, and density islands
- **NMF & ICA** — parts-based factorization and blind signal separation

## 2. Machine Learning Mechanics
- **Gradient Descent & Optimization** — learning rate, momentum, Adam, saddle points
- **Ridge ($L_2$) vs. Lasso ($L_1$)** — circle vs. diamond constraint geometry
- **Cross-Validation & Hyperparameter Tuning** — nested CV and complexity curves
- **Decision Trees** — greedy Gini/entropy axis splits in 2D
- **Bagging vs. Boosting** — variance averaging (Random Forests) vs. residual fitting
- **Margins, Kernels & SVMs** — support vectors and lifting inseparable data
- **Calibration & Proper Scoring Rules** — reliability curves, Brier score, log-loss
- **Neural Networks** — layer-by-layer space warping

## 3. Evaluation, Fairness & Pitfalls
- **Thresholds, ROC & Precision–Recall** — class imbalance traps
- **⚠ Data Leakage** — preprocessing before split, target/time leakage
- **Explainability: PDP, Permutation & SHAP** — correlated features and Shapley credit
- **Fairness & Metric Impossibility** — base-rate trade-offs across groups

## 4. Causal Inference & Experimentation
- **DAGs: Confounders, Mediators & Colliders** — how conditioning creates or removes bias
- **A/B Testing in Practice** — peeking inflation, SRM, CUPED, novelty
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
