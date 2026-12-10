/*
 * Shared runtime helpers for explainer pages: DOM shortcuts, HiDPI canvas
 * sizing & theme/resize redraw orchestration, chart axes & primitives,
 * math/simulation utilities, KaTeX overflow handling, and quiz rendering.
 *
 * Load synchronously right before the page's inline <script> (after KaTeX
 * if used) so window.XP.lib is immediately ready; safe over file://.
 */
(function () {
  'use strict';
  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const C = n => getComputedStyle(root).getPropertyValue(n).trim();
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const f1 = x => x.toFixed(1), f2 = x => x.toFixed(2), f3 = x => x.toFixed(3), f4 = x => x.toFixed(4);
  const fmtN = x => Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : String(+x.toFixed(2));
  const pct = x => (100 * x).toFixed(1) + '%';
  const comma = n => n.toLocaleString('en-US');
  const SANS = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
  const MONO = 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
  const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const TAU = Math.PI * 2;
  const SQ2PI = Math.sqrt(TAU);

  /* ---------- KaTeX & equation overflow ---------- */
  function markOverflow(el) {
    if (!el) return;
    el.classList.toggle('ovf', el.scrollWidth - el.clientWidth - el.scrollLeft > 2);
  }
  function markAllOverflow() { $$('.katex-display').forEach(markOverflow); }
  function tex(el, s, display) {
    if (!el) return;
    if (window.katex) {
      try {
        katex.render(s, el, {throwOnError: false, displayMode: !!display});
        markOverflow(el.querySelector('.katex-display'));
        return;
      } catch (e) {}
    }
    el.textContent = s;
  }
  if (window.renderMathInElement) {
    renderMathInElement(document.body, {
      delimiters: [{left: '$$', right: '$$', display: true}, {left: '\\(', right: '\\)', display: false}],
      throwOnError: false
    });
  }
  document.addEventListener('scroll', e => {
    if (e.target.classList && e.target.classList.contains('katex-display')) markOverflow(e.target);
  }, true);
  markAllOverflow();
  window.addEventListener('load', markAllOverflow);

  /* ---------- canvas & redraw lifecycle ---------- */
  function fit(c) {
    const r = c.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (c.width !== w * dpr || c.height !== h * dpr) { c.width = w * dpr; c.height = h * dpr; }
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return {ctx, w, h};
  }
  const redraws = [];
  function redrawAll() { redraws.forEach(f => f()); if (window.katex) markAllOverflow(); }
  let rT;
  window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(redrawAll, 80); });
  const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  if (mq && mq.addEventListener) mq.addEventListener('change', redrawAll);
  new MutationObserver(redrawAll).observe(root, {attributes: true, attributeFilter: ['data-theme']});

  /* ---------- UI helpers ---------- */
  function bindRange(input, out, cb, fmtOrDec) {
    const fmt = typeof fmtOrDec === 'number' ? v => v.toFixed(fmtOrDec) : (fmtOrDec || fmtN);
    const f = () => { const v = parseFloat(input.value); if (out) out.textContent = fmt(v); cb(v); };
    input.addEventListener('input', f);
    f();
  }
  function setRange(input, v) { input.value = v; input.dispatchEvent(new Event('input')); }
  function pressSeg(sel, attr, v) {
    $$(sel).forEach(b => {
      const on = b.dataset[attr] === String(v);
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  }
  function setH(cv, wide, narrow) {
    const want = (cv.getBoundingClientRect().width < 560 ? narrow : wide) + 'px';
    if (cv.style.height !== want) cv.style.height = want;
  }

  /* ---------- chart primitives ---------- */
  function niceTicks(max, count) {
    const raw = max / count, mag = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / mag;
    const step = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag;
    const t = [];
    for (let v = 0; v <= max + 1e-9; v += step) t.push(v);
    return t;
  }
  function stepFmt(ticks) {
    const st = ticks.length > 1 ? ticks[1] - ticks[0] : 1;
    const d = Math.max(0, Math.ceil(-Math.log10(st) - 1e-9));
    return v => v.toFixed(d);
  }
  function intStep(px, minPx) {
    for (const s of [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000]) if (s * px >= minPx) return s;
    return 1000;
  }
  function ticksIn(lo, hi, count) {
    const raw = (hi - lo) / count, mag = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / mag;
    const st = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag, t = [];
    for (let v = Math.ceil(lo / st - 1e-9) * st; v <= hi + 1e-9; v += st) t.push(+v.toFixed(10));
    return t;
  }
  function yGrid(ctx, X0, X1, ys, ticks, fmt) {
    ctx.font = '11px ' + MONO; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ticks.forEach(v => {
      const y = Math.round(ys(v)) + .5;
      ctx.strokeStyle = C('--line'); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(X0, y); ctx.lineTo(X1, y); ctx.stroke();
      ctx.fillStyle = C('--ink-3'); ctx.fillText(fmt(v), X0 - 6, y);
    });
  }
  function xAxis(ctx, X0, X1, Y0, lo, hi, fmt) {
    ctx.strokeStyle = C('--ink-3'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X0, Y0 + .5); ctx.lineTo(X1, Y0 + .5); ctx.stroke();
    const t = ticksIn(lo, hi, Math.max(2, Math.floor((X1 - X0) / 60)));
    const st = t.length > 1 ? t[1] - t[0] : 1, d = Math.max(0, Math.ceil(-Math.log10(st) - 1e-9));
    ctx.fillStyle = C('--ink-3'); ctx.font = '11px ' + MONO; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    t.forEach(v => ctx.fillText(fmt ? fmt(v) : v.toFixed(d), X0 + (v - lo) / (hi - lo) * (X1 - X0), Y0 + 5));
  }
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, Math.abs(h) / 2));
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function dot(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, TAU); ctx.fill(); }
  function vline(ctx, x, y0, y1, color, dash, lw) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw || 1.5; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(Math.round(x) + .5, y0); ctx.lineTo(Math.round(x) + .5, y1); ctx.stroke(); ctx.restore();
  }
  function dashH(ctx, x0, x1, y, color, lw) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw || 1.5; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(x0, Math.round(y) + .5); ctx.lineTo(x1, Math.round(y) + .5); ctx.stroke(); ctx.restore();
  }
  function label(ctx, x, y, text, color, X0, X1) {
    ctx.font = '600 11px ' + MONO; ctx.fillStyle = color; ctx.textBaseline = 'top';
    const right = x > (X0 + X1) / 2; ctx.textAlign = right ? 'right' : 'left';
    ctx.fillText(text, x + (right ? -5 : 5), y);
  }
  function bar(ctx, x, w, y, Y0, color) {
    const hh = Y0 - y; if (!(hh > .2)) return;
    ctx.fillStyle = color;
    if (w >= 6 && hh >= 3) { roundRect(ctx, x, y, w, hh, Math.min(3, w / 4)); ctx.fill(); } else ctx.fillRect(x, y, w, hh);
  }
  function frame(ctx, w, h, o) {
    const X0 = o.left != null ? o.left : 40, X1 = w - 10, Y0 = h - 24, Y1 = o.top != null ? o.top : 12;
    const span = o.hi - o.lo + 1, bw = (X1 - X0) / span;
    const xc = k => X0 + bw * (k - o.lo + .5), xr = x => X0 + bw * (x - o.lo + .5);
    const ys = v => Y0 - (v / o.ymax) * (Y0 - Y1);
    if (o.grid !== false) {
      const t = niceTicks(o.ymax, o.ny || 3).filter(v => v <= o.ymax * 1.0001);
      yGrid(ctx, X0, X1, ys, t, o.yfmt || stepFmt(t));
    }
    ctx.strokeStyle = C('--ink-3'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X0, Y0 + .5); ctx.lineTo(X1, Y0 + .5); ctx.stroke();
    ctx.fillStyle = C('--ink-3'); ctx.font = '11px ' + MONO; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    const st = o.step || intStep(bw, o.minLabel || 24);
    const l0 = o.lmin != null ? o.lmin : o.lo, l1 = o.lmax != null ? o.lmax : o.hi;
    for (let k = Math.ceil(l0 / st) * st; k <= l1; k += st) ctx.fillText(o.lab ? o.lab(k) : k, xc(k), Y0 + 6);
    return {X0, X1, Y0, Y1, bw, xc, xr, ys, lo: o.lo, hi: o.hi};
  }
  function probFrame(ctx, w, h, o) {
    return frame(ctx, w, h, Object.assign({left: 44, ny: 4, minLabel: 22}, o));
  }
  function drawBars(ctx, F, lo, hi, val, color, frac) {
    const bwid = Math.max(1, F.bw * (frac == null ? .8 : frac));
    for (let k = lo; k <= hi; k++) {
      const v = val(k); if (!(v > 0)) continue;
      const y = F.ys(v), hh = F.Y0 - y; if (hh < 0.2) continue;
      const x = F.xc(k) - bwid / 2;
      ctx.fillStyle = typeof color === 'function' ? color(k) : color;
      if (bwid >= 6 && hh >= 3) { roundRect(ctx, x, y, bwid, hh, Math.min(3, bwid / 4)); ctx.fill(); }
      else ctx.fillRect(x, y, bwid, hh);
    }
  }
  function emptyNote(ctx, w, h, text) {
    ctx.fillStyle = C('--ink-3'); ctx.font = '13px ' + MONO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 - 8);
  }
  function tag(ctx, text, x, y, color, align) {
    ctx.font = '600 11px ' + MONO; const tw = ctx.measureText(text).width;
    const x0 = align === 'right' ? x - tw - 4 : align === 'center' ? x - tw / 2 - 2 : x - 2;
    ctx.fillStyle = C('--surface'); ctx.globalAlpha = .9; ctx.fillRect(x0, y - 1, tw + 6, 15); ctx.globalAlpha = 1;
    ctx.fillStyle = color; ctx.textBaseline = 'top'; ctx.textAlign = 'left'; ctx.fillText(text, x0 + 2, y + 1);
  }
  function tagAt(ctx, text, x, y, color, X0, X1) {
    ctx.font = '600 11px ' + MONO; const tw = ctx.measureText(text).width;
    if (x + 6 + tw > X1) tag(ctx, text, Math.max(X0 + tw + 4, x - 6), y, color, 'right');
    else tag(ctx, text, Math.max(X0 + 2, x + 6), y, color);
  }
  function cax(ctx, w, h, o) {
    const X0 = o.left != null ? o.left : 44, X1 = w - (o.right != null ? o.right : 12);
    const Y0 = h - (o.bottom != null ? o.bottom : 24), Y1 = o.top != null ? o.top : 12;
    const xmin = o.xmin || 0, xmax = o.xmax;
    const xs = x => X0 + (x - xmin) / (xmax - xmin) * (X1 - X0);
    const ixs = px => xmin + (px - X0) / (X1 - X0) * (xmax - xmin);
    const ys = o.yscale ? o.yscale(Y0, Y1) : (v => Y0 - v / o.ymax * (Y0 - Y1));
    if (o.ygrid !== false) {
      const t = o.yticks || niceTicks(o.ymax, o.ny || 4).filter(v => v <= o.ymax * 1.0001);
      yGrid(ctx, X0, X1, ys, t, o.yfmt || stepFmt(t));
    }
    ctx.strokeStyle = C('--ink-3'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X0, Y0 + .5); ctx.lineTo(X1, Y0 + .5); ctx.stroke();
    if (o.xlabels !== false) {
      const t0 = niceTicks(xmax - xmin, Math.max(2, Math.floor((X1 - X0) / (o.xgap || 58))));
      const st = t0.length > 1 ? t0[1] - t0[0] : (xmax - xmin), xt = [];
      for (let v = Math.ceil(xmin / st - 1e-9) * st; v <= xmax + st * 1e-9; v += st) xt.push(Math.abs(v) < st * 1e-9 ? 0 : v);
      const fmt = o.xfmt || stepFmt(t0);
      ctx.fillStyle = C('--ink-3'); ctx.font = '11px ' + MONO; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      xt.forEach(v => ctx.fillText(fmt(v), xs(v), Y0 + 6));
    }
    return {X0, X1, Y0, Y1, xs, ixs, ys};
  }
  function clipTo(ctx, A) { ctx.save(); ctx.beginPath(); ctx.rect(A.X0, A.Y1 - 4, A.X1 - A.X0 + 1, A.Y0 - A.Y1 + 4.5); ctx.clip(); }
  function pathFn(ctx, A, f, x0, x1, n) {
    n = n || 240; ctx.beginPath(); let on = false;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, v = f(x);
      if (!isFinite(v)) { on = false; continue; }
      const px = A.xs(x), py = A.ys(v);
      if (on) ctx.lineTo(px, py); else { ctx.moveTo(px, py); on = true; }
    }
  }
  function fillFn(ctx, A, f, x0, x1, color, n) {
    if (!(x1 > x0)) return;
    n = n || 160; ctx.beginPath(); ctx.moveTo(A.xs(x0), A.Y0);
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; ctx.lineTo(A.xs(x), A.ys(f(x))); }
    ctx.lineTo(A.xs(x1), A.Y0); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  }
  function drawHistDensity(ctx, A, counts, bw, n, color) {
    if (!n) return;
    ctx.fillStyle = color;
    for (let b = 0; b < counts.length; b++) {
      if (!counts[b]) continue;
      const d = counts[b] / (n * bw), x0 = A.xs(b * bw), x1 = A.xs((b + 1) * bw), y = A.ys(d);
      const g = x1 - x0 > 5 ? 1 : 0;
      ctx.fillRect(x0 + g / 2, y, Math.max(1, x1 - x0 - g), A.Y0 - y);
    }
  }
  function histMax(counts, bw, n) {
    let m = 0; if (!n) return 0;
    for (const c of counts) m = Math.max(m, c / (n * bw));
    return m;
  }

  /* ---------- randomness & stats helpers ---------- */
  let spare = null;
  function gauss() {
    if (spare != null) { const s = spare; spare = null; return s; }
    let u = 0, v = 0; while (u === 0) u = Math.random(); v = Math.random();
    const r = Math.sqrt(-2 * Math.log(u)); spare = r * Math.sin(TAU * v); return r * Math.cos(TAU * v);
  }
  function gaussS() {
    let u = 0; while (u === 0) u = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * Math.random());
  }
  function shuffled(a) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  }
  function corr(x, y) {
    const n = x.length; let mx = 0, my = 0;
    for (let i = 0; i < n; i++) { mx += x[i]; my += y[i]; }
    mx /= n; my /= n;
    let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < n; i++) { const a = x[i] - mx, b = y[i] - my; sxy += a * b; sxx += a * a; syy += b * b; }
    return sxy / Math.sqrt(sxx * syy);
  }
  function binom(n, p) { let k = 0; for (let i = 0; i < n; i++) if (Math.random() < p) k++; return k; }
  function flips(n) { const a = new Array(n); for (let i = 0; i < n; i++) a[i] = Math.random() < .5 ? 1 : 0; return a; }
  function longestRun(a) {
    let best = 1, cur = 1, start = 0, bs = 0;
    for (let i = 1; i < a.length; i++) {
      if (a[i] === a[i - 1]) cur++; else { cur = 1; start = i; }
      if (cur > best) { best = cur; bs = start; }
    }
    return {len: best, start: bs};
  }
  function switches(a) { let s = 0; for (let i = 1; i < a.length; i++) if (a[i] !== a[i - 1]) s++; return s; }
  function erfc(x) {
    const z = Math.abs(x), t = 1 / (1 + .5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (.37409196 + t * (.09678418 + t * (-.18628806 + t * (.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-.82215223 + t * .17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  const Phi = z => .5 * erfc(-z / Math.SQRT2);
  const LF = [0];
  function lf(n) { while (LF.length <= n) { const i = LF.length; LF.push(LF[i - 1] + Math.log(i)); } return LF[n]; }
  function lgam(x) {
    const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < .5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgam(1 - x);
    x -= 1; let a = c[0]; const t = x + 7.5;
    for (let i = 1; i < 9; i++) a += c[i] / (x + i);
    return .5 * Math.log(TAU) + (x + .5) * Math.log(t) - t + Math.log(a);
  }
  const lchoose = (n, k) => lgam(n + 1) - lgam(k + 1) - lgam(n - k + 1);
  function gammaPQ(a, x) {
    if (x <= 0) return [0, 1];
    const lead = Math.exp(-x + a * Math.log(x) - lgam(a));
    if (x < a + 1) {
      let ap = a, del = 1 / a, sum = del;
      for (let i = 0; i < 4000; i++) { ap += 1; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-16) break; }
      const P = Math.min(1, sum * lead); return [P, 1 - P];
    }
    const TINY = 1e-300; let b = x + 1 - a, c = 1 / TINY, d = 1 / b, hh = d;
    for (let i = 1; i < 4000; i++) {
      const an = -i * (i - a); b += 2;
      d = an * d + b; if (Math.abs(d) < TINY) d = TINY;
      c = b + an / c; if (Math.abs(c) < TINY) c = TINY;
      d = 1 / d; const del = d * c; hh *= del; if (Math.abs(del - 1) < 1e-16) break;
    }
    const Q = Math.max(0, lead * hh); return [1 - Q, Q];
  }
  const gammaP = (a, x) => gammaPQ(a, x)[0];
  function gammaQuantile(a, p) {
    let lo = 0, hi = Math.max(1, 2 * a);
    while (gammaP(a, hi) < p) hi *= 2;
    for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (gammaP(a, m) < p) lo = m; else hi = m; if (hi - lo < 1e-12 * hi) break; }
    return (lo + hi) / 2;
  }
  function gPDF(t, a, l) {
    if (t <= 0) return a < 1 ? Infinity : a === 1 ? l : 0;
    return Math.exp(a * Math.log(l) + (a - 1) * Math.log(t) - l * t - lgam(a));
  }
  const gCDF = (t, a, l) => gammaP(a, l * t);
  const gQ = (a, l, p) => gammaQuantile(a, p) / l;
  const phi = z => Math.exp(-z * z / 2) / SQ2PI;
  const nPDF = (x, m, s) => phi((x - m) / s) / s;
  function poisPMF(l, k) { return k < 0 ? 0 : l <= 0 ? (k === 0 ? 1 : 0) : Math.exp(-l + k * Math.log(l) - lf(k)); }
  function betacf(a, b, x) {
    const M = 200, E = 3e-12, qab = a + b, qap = a + 1, qam = a - 1;
    let c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < 1e-30) d = 1e-30;
    d = 1 / d; let h = d;
    for (let m = 1; m <= M; m++) {
      const m2 = 2 * m;
      let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30;
      c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30;
      d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30;
      c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30;
      d = 1 / d; const del = d * c; h *= del;
      if (Math.abs(del - 1) < E) break;
    }
    return h;
  }
  function ibeta(x, a, b) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    const bt = Math.exp(lgam(a + b) - lgam(a) - lgam(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
  }
  const expS = () => -Math.log(1 - Math.random());
  function gammaS(a) {
    if (a < 1) { let u = 0; while (u === 0) u = Math.random(); return gammaS(a + 1) * Math.pow(u, 1 / a); }
    const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) {
      let x, v;
      do { x = gaussS(); v = 1 + c * x; } while (v <= 0);
      v = v * v * v; const u = Math.random();
      if (u < 1 - 0.0331 * x * x * x * x) return d * v;
      if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
    }
  }
  function poisS(l) {
    if (!(l > 0)) return 0;
    if (l < 30) { let k = 0, s = expS(); while (s < l) { k++; s += expS(); } return k; }
    const m = Math.floor(l), u = Math.random();
    let F = 1 - gammaP(m + 1, l), pm = poisPMF(l, m), p = pm, k = m;
    if (u <= F) { while (k > 0 && u <= F - p) { F -= p; p = p * k / l; k--; } return k; }
    while (u > F && p > 0 && k < m + 1e6) { k++; p = p * l / k; F += p; }
    return k;
  }
  const nf = n => n.toLocaleString('en-US');
  const fmtSig = x => {
    const a = Math.abs(x);
    if (Math.abs(x - Math.round(x)) < 1e-9) return nf(Math.round(x));
    return a >= 1e4 ? nf(Math.round(x)) : a >= 100 ? x.toFixed(0) : a >= 1 ? x.toFixed(2) : x.toFixed(3);
  };
  const pp = x => (100 * x).toFixed(2) + '%';
  function pickBtns(attr, cb) {
    const bs = $$('[data-' + attr + ']');
    bs.forEach(b => b.addEventListener('click', () => {
      bs.forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      cb(b.dataset[attr]);
    }));
    return bs;
  }
  function onScreen(el, cb) {
    if ('IntersectionObserver' in window) new IntersectionObserver(es => cb(es[0].isIntersecting)).observe(el);
  }
  function histDraw(ctx, A, counts, x0, bw, n, color) {
    ctx.fillStyle = color;
    counts.forEach((c, b) => {
      if (!c) return;
      const xa = A.xs(x0 + b * bw), xb = A.xs(x0 + (b + 1) * bw), y = A.ys(c / (n * bw)), g = xb - xa > 5 ? 1 : 0;
      ctx.fillRect(xa + g / 2, y, Math.max(1, xb - xa - g), A.Y0 - y);
    });
  }
  function gYmax(a, l, x1) {
    if (a >= 1) return gPDF(a === 1 ? 0 : (a - 1) / l, a, l);
    return gPDF(x1 * 0.03, a, l);
  }

  /* ---------- common page helpers (were copied into many pages) ---------- */
  /* seeded PRNG (mulberry32): const r = rng(7); r() → [0,1) */
  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function txt(ctx, s, x, y, color, align, font, base) {
    ctx.font = font || '11px ' + MONO; ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = base || 'top'; ctx.fillText(s, x, y);
  }
  function panelTitle(ctx, s, x, y, color) { txt(ctx, s, x, y, color || C('--ink-2'), 'left', '600 12px ' + MONO); }
  function ring(ctx, x, y, r, color, lw) { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw || 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.restore(); }
  function hline(ctx, x0, x1, y, color, lw) { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw || 1; ctx.beginPath(); ctx.moveTo(x0, Math.round(y) + .5); ctx.lineTo(x1, Math.round(y) + .5); ctx.stroke(); ctx.restore(); }
  function seg(ctx, x0, y0, x1, y1, color, lw, dash, alpha) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw || 1; if (dash) ctx.setLineDash(dash); if (alpha != null) ctx.globalAlpha = alpha;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore();
  }

  /* ---------- quiz runner ---------- */
  function quiz(Q, opts) {
    opts = opts || {};
    const box = $(opts.box || '#quiz'), score = $(opts.score || '#quizScore');
    if (!box) return;
    let answered = 0, right = 0;
    const yesNo = opts.yes != null;
    const labels = opts.labels;
    Q.forEach(qq => {
      const d = document.createElement('div'); d.className = 'qitem';
      const btns = yesNo
        ? `<button class="btn" data-a="1">${opts.yes}</button><button class="btn" data-a="0">${opts.no}</button>`
        : (labels || qq.o).map((t, i) => `<button class="btn" data-i="${i}">${t}</button>`).join('');
      d.innerHTML = `<p>${qq.s}</p><div class="qbtns">${btns}</div><p class="qexp" hidden></p>`;
      const exp = d.querySelector('.qexp');
      d.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
        const ok = yesNo ? (b.dataset.a === '1') === qq.a : +b.dataset.i === qq.a;
        if (!d.dataset.done) { d.dataset.done = '1'; answered++; if (ok) right++; }
        d.querySelectorAll('button').forEach(x => x.classList.remove('right', 'wrong'));
        b.classList.add(ok ? 'right' : 'wrong');
        const noMsg = labels ? `✗ Not quite: ${labels[qq.a]}.` : '✗ Not quite.';
        exp.hidden = false;
        exp.innerHTML = `<b>${ok ? '✓ Right.' : noMsg}</b> ${qq.e}`;
        if (score) score.textContent = `${answered} of ${Q.length} answered · ${right} right on the first try`;
      }));
      box.appendChild(d);
    });
  }

  const lib = {
    $, $$, root, C, clamp, f1, f2, f3, f4, fmtN, pct, comma, SANS, MONO, RM, TAU, SQ2PI,
    markOverflow, markAllOverflow, tex,
    fit, redraws, redrawAll,
    bindRange, setRange, pressSeg, setH,
    niceTicks, stepFmt, intStep, ticksIn, yGrid, xAxis, roundRect, dot, vline, dashH, label, bar,
    frame, probFrame, drawBars, emptyNote, tag, tagAt, cax, clipTo, pathFn, fillFn, drawHistDensity, histMax,
    gauss, gaussS, shuffled, corr, binom, flips, longestRun, switches,
    erfc, Phi, lf, lgam, gammaln: lgam, lchoose, gammaPQ, gammaP, gammaQuantile, gPDF, gCDF, gQ,
    phi, nPDF, poisPMF, betacf, ibeta, expS, gammaS, poisS,
    nf, fmtSig, pp, pickBtns, onScreen, histDraw, gYmax,
    rng, txt, panelTitle, ring, hline, seg,
    quiz
  };

  window.XP = Object.assign(window.XP || {}, {lib, quiz});
})();
