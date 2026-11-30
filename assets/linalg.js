/*
 * Linear algebra for the data-science pages, run live in the browser:
 * symmetric eigen-decomposition (Householder tridiagonalisation + implicit QL,
 * after the public-domain JAMA routines tred2/tql2) and a truncated SVD built
 * on it. Fast enough for matrices up to a few hundred rows.
 *
 *   XP.linalg.eigSym(S)        → {values (largest first), vectors (columns)}
 *   XP.linalg.svd(A, m, n, k)  → {s, U, V, all, energy} for the k largest singular
 *                                values (all: every singular value; energy: Σσ²);
 *                                A is a Float64Array, row by row (m × n);
 *                                U is m × k and V is n × k, column by column.
 */
(function () {
  'use strict';

  function tred2(V, d, e, n) {
    for (let j = 0; j < n; j++) d[j] = V[n - 1][j];
    for (let i = n - 1; i > 0; i--) {
      let scale = 0, h = 0;
      for (let k = 0; k < i; k++) scale += Math.abs(d[k]);
      if (scale === 0) {
        e[i] = d[i - 1];
        for (let j = 0; j < i; j++) { d[j] = V[i - 1][j]; V[i][j] = 0; V[j][i] = 0; }
      } else {
        for (let k = 0; k < i; k++) { d[k] /= scale; h += d[k] * d[k]; }
        let f = d[i - 1], g = Math.sqrt(h);
        if (f > 0) g = -g;
        e[i] = scale * g; h -= f * g; d[i - 1] = f - g;
        for (let j = 0; j < i; j++) e[j] = 0;
        for (let j = 0; j < i; j++) {
          f = d[j]; V[j][i] = f; g = e[j] + V[j][j] * f;
          for (let k = j + 1; k <= i - 1; k++) { g += V[k][j] * d[k]; e[k] += V[k][j] * f; }
          e[j] = g;
        }
        f = 0;
        for (let j = 0; j < i; j++) { e[j] /= h; f += e[j] * d[j]; }
        const hh = f / (h + h);
        for (let j = 0; j < i; j++) e[j] -= hh * d[j];
        for (let j = 0; j < i; j++) {
          f = d[j]; g = e[j];
          for (let k = j; k <= i - 1; k++) V[k][j] -= (f * e[k] + g * d[k]);
          d[j] = V[i - 1][j]; V[i][j] = 0;
        }
      }
      d[i] = h;
    }
    for (let i = 0; i < n - 1; i++) {
      V[n - 1][i] = V[i][i]; V[i][i] = 1;
      const h = d[i + 1];
      if (h !== 0) {
        for (let k = 0; k <= i; k++) d[k] = V[k][i + 1] / h;
        for (let j = 0; j <= i; j++) {
          let g = 0;
          for (let k = 0; k <= i; k++) g += V[k][i + 1] * V[k][j];
          for (let k = 0; k <= i; k++) V[k][j] -= g * d[k];
        }
      }
      for (let k = 0; k <= i; k++) V[k][i + 1] = 0;
    }
    for (let j = 0; j < n; j++) { d[j] = V[n - 1][j]; V[n - 1][j] = 0; }
    V[n - 1][n - 1] = 1;
    e[0] = 0;
  }

  function tql2(V, d, e, n) {
    for (let i = 1; i < n; i++) e[i - 1] = e[i];
    e[n - 1] = 0;
    let f = 0, tst1 = 0;
    const eps = Math.pow(2, -52);
    for (let l = 0; l < n; l++) {
      tst1 = Math.max(tst1, Math.abs(d[l]) + Math.abs(e[l]));
      let m = l;
      while (m < n) { if (Math.abs(e[m]) <= eps * tst1) break; m++; }
      if (m > l) {
        let iter = 0;
        do {
          if (++iter > 60) break;
          let g = d[l], p = (d[l + 1] - g) / (2 * e[l]), r = Math.hypot(p, 1);
          if (p < 0) r = -r;
          d[l] = e[l] / (p + r); d[l + 1] = e[l] * (p + r);
          const dl1 = d[l + 1];
          let h = g - d[l];
          for (let i = l + 2; i < n; i++) d[i] -= h;
          f += h;
          p = d[m];
          let c = 1, c2 = c, c3 = c, s = 0, s2 = 0;
          const el1 = e[l + 1];
          for (let i = m - 1; i >= l; i--) {
            c3 = c2; c2 = c; s2 = s;
            g = c * e[i]; h = c * p; r = Math.hypot(p, e[i]);
            e[i + 1] = s * r; s = e[i] / r; c = p / r;
            p = c * d[i] - s * g;
            d[i + 1] = h + s * (c * g + s * d[i]);
            for (let k = 0; k < n; k++) {
              const row = V[k];
              h = row[i + 1]; row[i + 1] = s * row[i] + c * h; row[i] = c * row[i] - s * h;
            }
          }
          p = -s * s2 * c3 * el1 * e[l] / dl1;
          e[l] = s * p; d[l] = c * p;
        } while (Math.abs(e[l]) > eps * tst1);
      }
      d[l] += f; e[l] = 0;
    }
  }

  /* S: array of rows (symmetric). Returns eigenvalues largest first and the
     matching unit eigenvectors as columns of an array of rows. */
  function eigSym(S) {
    const n = S.length, V = S.map(r => Float64Array.from(r)), d = new Float64Array(n), e = new Float64Array(n);
    tred2(V, d, e, n); tql2(V, d, e, n);
    const ord = Array.from({length: n}, (_, i) => i).sort((a, b) => d[b] - d[a]);
    return {values: ord.map(i => d[i]), vectors: V.map(r => ord.map(i => r[i]))};
  }

  /* truncated SVD through the eigen-decomposition of AᵀA (n × n) */
  function svd(A, m, n, k) {
    k = Math.min(k || n, n);
    const G = Array.from({length: n}, () => new Float64Array(n));
    for (let r = 0; r < m; r++) {
      const o = r * n;
      for (let i = 0; i < n; i++) {
        const a = A[o + i]; if (a === 0) continue;
        const Gi = G[i];
        for (let j = i; j < n; j++) Gi[j] += a * A[o + j];
      }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) G[i][j] = G[j][i];
    const E = eigSym(G);
    const s = new Float64Array(k), U = new Float64Array(m * k), V = new Float64Array(n * k);
    for (let c = 0; c < k; c++) {
      const sig = Math.sqrt(Math.max(0, E.values[c])); s[c] = sig;
      for (let j = 0; j < n; j++) V[c * n + j] = E.vectors[j][c];
      /* sign convention: make each v have a positive sum, so pictures are stable */
      let sum = 0; for (let j = 0; j < n; j++) sum += V[c * n + j];
      if (sum < 0) for (let j = 0; j < n; j++) V[c * n + j] *= -1;
      for (let r = 0; r < m; r++) {
        let t = 0; const o = r * n;
        for (let j = 0; j < n; j++) t += A[o + j] * V[c * n + j];
        U[c * m + r] = sig > 1e-12 ? t / sig : 0;
      }
    }
    const all = E.values.map(v => Math.sqrt(Math.max(0, v)));
    return {s, U, V, m, n, k, all, energy: E.values.reduce((a, v) => a + Math.max(0, v), 0)};
  }

  const XP = window.XP = window.XP || {};
  XP.linalg = {eigSym, svd};
})();
