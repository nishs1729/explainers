/*
 * The stage: the shared transformation widget for the dimensionality-reduction
 * pages (data-science/). Every page that moves space uses it, so every move
 * looks and behaves the same.
 *
 *   const st = XP.stage.Stage(canvas, {editable: true, layer: {...}});
 *   XP.stage.matrixUI(el, st);          // live, typeable matrix readout
 *   XP.stage.controls(el, st);          // play, step, scrub
 *   st.play([{M: A, label: 'shear'}, {M: B, label: 'rotate'}]);
 *   const tl = XP.stage.Timeline(tl => draw(tl.T()));   // steps drawn by hand
 *   tl.setPath([{M: [[1]], label: 'square'}, ...]); XP.stage.controls(el, tl);
 *
 * Motion rules: nothing jumps. A move from P to Q travels the straight path
 * (1−t)P + tQ unless Q is a pure rotation of P, which turns rigidly. Each
 * move takes `dur` ms, eased; under prefers-reduced-motion moves are instant
 * cuts but the scrubber still shows every in-between state.
 *
 * Load after explainer.js (uses XP.lib) and before the page script.
 */
(function () {
  'use strict';
  const L = XP.lib;
  const {C, fit, redraws, RM, MONO, TAU, clamp} = L;

  /* ---------- small matrix kit (arrays of rows) ---------- */
  const eye = n => Array.from({length: n}, (_, i) => Array.from({length: n}, (_, j) => +(i === j)));
  const copy = M => M.map(r => r.slice());
  const mul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, a, k) => s + a * B[k][j], 0)));
  const apply = (M, v) => M.map(r => r.reduce((s, a, k) => s + a * v[k], 0));
  const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const det3 = M => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
  function inv2(M) {
    const d = det2(M);
    if (Math.abs(d) < 1e-9) return null;
    return [[M[1][1] / d, -M[0][1] / d], [-M[1][0] / d, M[0][0] / d]];
  }
  const lerp = (A, B, u) => A.map((r, i) => r.map((a, j) => a + (B[i][j] - a) * u));
  const rot2 = t => [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]];
  /* rotation by t about 'x', 'y', 'z' or any unit vector [x, y, z] (Rodrigues) */
  const rot3 = (axis, t) => {
    const c = Math.cos(t), s = Math.sin(t);
    if (Array.isArray(axis)) {
      const [x, y, z] = axis, k = 1 - c;
      return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]];
    }
    return axis === 'x' ? [[1, 0, 0], [0, c, -s], [0, s, c]] : axis === 'y' ? [[c, 0, s], [0, 1, 0], [-s, 0, c]] : [[c, -s, 0], [s, c, 0], [0, 0, 1]];
  };
  /* axis and angle of a 3 × 3 rotation matrix (det +1) */
  function axisAngle3(R) {
    const t = Math.acos(Math.max(-1, Math.min(1, (R[0][0] + R[1][1] + R[2][2] - 1) / 2)));
    if (t < 1e-9) return {axis: [0, 0, 1], angle: 0};
    let a = [R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]], n = Math.hypot(...a);
    if (n < 1e-9) {
      /* a half turn: the axis is the column of R + I with the largest length */
      const B = R.map((r, i) => r.map((v, j) => (v + (i === j ? 1 : 0)) / 2));
      const cols = [0, 1, 2].map(j => [B[0][j], B[1][j], B[2][j]]);
      a = cols.reduce((p, q) => Math.hypot(...q) > Math.hypot(...p) ? q : p); n = Math.hypot(...a);
    }
    return {axis: a.map(v => v / n), angle: t};
  }
  /* singular values of a 2×2 matrix, largest first */
  function sv2(M) {
    const q = M[0][0] ** 2 + M[0][1] ** 2 + M[1][0] ** 2 + M[1][1] ** 2, d = Math.abs(det2(M));
    const r = Math.sqrt(Math.max(0, q * q / 4 - d * d));
    return [Math.sqrt(q / 2 + r), Math.sqrt(Math.max(0, q / 2 - r))];
  }
  /* if Q = R(θ)·P for a rotation R(θ), return θ, else null */
  function rotBetween(P, Q) {
    const Pi = inv2(P); if (!Pi) return null;
    const D = mul(Q, Pi);
    if (Math.abs(D[0][0] - D[1][1]) > 1e-6 || Math.abs(D[0][1] + D[1][0]) > 1e-6) return null;
    if (Math.abs(Math.hypot(D[0][0], D[1][0]) - 1) > 1e-6) return null;
    return Math.atan2(D[1][0], D[0][0]);
  }
  /* the path from P to Q at fraction u; key.angle / key.axis force a rigid turn */
  function interp2(P, Q, u, key) {
    if (key && key.angle != null) return mul(rot2(key.angle * u), P);
    if (!key || key.straight !== true) {
      const th = rotBetween(P, Q);
      if (th != null && Math.abs(th) > 1e-9) return mul(rot2(th * u), P);
    }
    return lerp(P, Q, u);
  }
  function interp3(P, Q, u, key) {
    if (key && key.angle != null) return mul(rot3(key.axis || 'z', key.angle * u), P);
    return lerp(P, Q, u);
  }
  /* next animation frame, with a timer fallback for when frames are not
     being produced (background tabs, headless screenshots) */
  function nextFrame(f) {
    let done = false, a = 0, b = 0;
    const run = () => { if (done) return; done = true; cancelAnimationFrame(a); clearTimeout(b); f(performance.now()); };
    a = requestAnimationFrame(run); b = setTimeout(run, 50);
    return () => { done = true; cancelAnimationFrame(a); clearTimeout(b); };
  }
  const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  const fmt = (v, d) => {
    d = d == null ? 2 : d;
    const r = Math.round(v * 10 ** d) / 10 ** d;
    const s = String(Math.abs(r) < 1e-12 ? 0 : r);
    return s[0] === '-' ? '−' + s.slice(1) : s;
  };
  const parseNum = s => {
    const v = parseFloat(String(s).trim().replace(/[−–]/g, '-'));
    return isFinite(v) ? v : null;
  };

  /* ---------- styles for the parts the stage builds ---------- */
  if (!document.getElementById('stage-css')) {
    const css = document.createElement('style');
    css.id = 'stage-css';
    css.textContent = `
.stg-canvas{touch-action:none;cursor:default;border-radius:10px}
.stg-canvas.can-grab{cursor:grab}.stg-canvas.grabbing{cursor:grabbing}.stg-canvas.can-draw{cursor:crosshair}
.stg-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin:10px 0 0}
.stg-ctl[hidden]{display:none}
.stg-ctl .stg-play{min-width:6.6em}
.stg-ctl .stg-step{padding:8px 11px;font-size:13px}
.stg-ctl input[type=range]{flex:1 1 140px;width:auto;min-width:120px}
.stg-lab{font-family:var(--mono);font-size:13px;color:var(--ink-2);min-width:7.5em}
.stg-mx{display:inline-flex;align-items:center;gap:10px;flex-wrap:wrap;font-family:var(--mono);font-size:14px;color:var(--ink-2)}
.stg-mxname{font-family:var(--serif);font-style:italic;font-size:18px;color:var(--ink)}
.stg-br{display:inline-grid;grid-auto-flow:column;grid-template-rows:auto auto;gap:4px 8px;padding:4px 8px;border-left:2px solid var(--ink-2);border-right:2px solid var(--ink-2);border-radius:5px}
.stg-br input,.stg-br span{font:600 15px var(--mono);width:4.4em;text-align:center;padding:4px 2px;border:1px solid var(--line);border-radius:6px;background:var(--bg)}
.stg-br span{display:inline-block;border-color:transparent;background:none}
.stg-br .c1{color:var(--axis-1)}.stg-br .c2{color:var(--axis-2)}.stg-br .c3{color:var(--axis-3)}
.stg-br input:focus{outline:2px solid var(--accent);outline-offset:1px}
.stg-det b{color:var(--ink)}
`;
    document.head.appendChild(css);
  }

  /* ---------- timeline: keyframes, a time T, and the motion engine ---------- */
  function timeline(st, n, interp, dur, frame) {
    const I = eye(n);
    let keys = [{M: I}], T = 0, cancel = null, moves = [], after = null;
    const ls = {};
    st.on = (ev, f) => { (ls[ev] = ls[ev] || []).push(f); return st; };
    const emit = (ev, x) => (ls[ev] || []).forEach(f => f(x));
    st.n = () => keys.length - 1;
    st.keys = () => keys;
    st.at = t => {
      const m = keys.length - 1; if (!m) return copy(keys[0].M);
      t = clamp(t, 0, m);
      const k = Math.min(m - 1, Math.floor(t));
      return interp(keys[k].M, keys[k + 1].M, t - k, keys[k + 1]);
    };
    st.M = () => st.at(T);
    st.target = () => copy(keys[keys.length - 1].M);
    st.T = () => T;
    st.seg = () => keys.length < 2 ? 0 : Math.min(keys.length - 1, Math.max(1, Math.ceil(T - 1e-9)));
    st.label = () => { const s = st.seg(); return T > 1e-9 && keys[s] ? keys[s].label || '' : ''; };
    st.playing = () => moves.length > 0;
    function tick() { frame(); emit('frame', T); }
    st.setT = t => { T = clamp(t, 0, keys.length - 1); tick(); };
    st.setPath = (ks, t) => {
      keys = [{M: I}].concat(ks.map(k => Object.assign({}, k, {M: copy(k.M)})));
      if (ks.length && ks[0].from) keys[0] = {M: copy(ks[0].from)};
      T = clamp(t == null ? 0 : t, 0, keys.length - 1);
      emit('path'); tick();
    };
    st.stop = () => {
      if (cancel) cancel(); cancel = null;
      const had = moves.length; moves = [];
      if (after) { const f = after; after = null; f(); }
      if (had) tick();
    };
    function loop(now) {
      const m = moves[0];
      if (m.t0 == null) m.t0 = now;
      const el = now - m.t0;
      if (m.hold) { if (el >= m.hold) moves.shift(); }
      else { const p = Math.min(1, el / m.d); T = m.a + (m.b - m.a) * ease(p); if (p >= 1) moves.shift(); }
      tick();
      if (moves.length) cancel = nextFrame(loop);
      else { cancel = null; if (after) { const f = after; after = null; f(); tick(); } }
    }
    /* animate T to `to`, pausing briefly at each keyframe on the way */
    st.runTo = (to, done) => {
      st.stop();
      to = clamp(to, 0, keys.length - 1);
      after = done || null;
      if (RM || Math.abs(to - T) < 1e-9) {
        T = to; const f = after; after = null; if (f) f(); tick(); return;
      }
      const dir = to > T ? 1 : -1, pts = [T];
      let k = dir > 0 ? Math.floor(T + 1e-9) + 1 : Math.ceil(T - 1e-9) - 1;
      while (dir > 0 ? k < to - 1e-9 : k > to + 1e-9) { pts.push(k); k += dir; }
      pts.push(to);
      for (let i = 1; i < pts.length; i++) {
        if (i > 1) moves.push({hold: 300});
        moves.push({a: pts[i - 1], b: pts[i], d: Math.max(160, dur * Math.abs(pts[i] - pts[i - 1]))});
      }
      tick();
      cancel = nextFrame(loop);
    };
    /* play a sequence of moves from the identity (or ks[0].from) */
    st.play = (ks, done) => { st.stop(); st.setPath(ks, 0); st.runTo(keys.length - 1, done); };
    /* move from wherever we are now to M, then keep "identity → M" as the path */
    st.go = (M, o) => {
      o = o || {};
      const from = st.M(), label = o.label || '';
      st.stop();
      keys = [{M: from}, {M: copy(M), label, straight: o.straight, angle: o.angle, axis: o.axis}]; T = 0; emit('path');
      st.runTo(1, () => { keys = [{M: I}, {M: copy(M), label}]; T = 1; emit('path'); if (o.done) o.done(); });
    };
    /* show M at once (used while the reader drags) */
    st.set = (M, label) => { st.stop(); keys = [{M: I}, {M: copy(M), label: label || ''}]; T = 1; emit('path'); tick(); };
    st.emit = emit;
  }

  /* ---------- drawing helpers ---------- */
  function arrow(ctx, x0, y0, x1, y1, color, lw, head) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw || 3.5; ctx.lineCap = 'round';
    if (len < 3) { ctx.beginPath(); ctx.arc(x0, y0, 4, 0, TAU); ctx.fill(); ctx.restore(); return; }
    const h = Math.min(head || 13, len * .45), ux = dx / len, uy = dy / len;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - ux * h * .8, y1 - uy * h * .8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - ux * h - uy * h * .5, y1 - uy * h + ux * h * .5);
    ctx.lineTo(x1 - ux * h + uy * h * .5, y1 - uy * h - ux * h * .5);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function chip(ctx, text, x, y, color) {
    ctx.font = '600 12px ' + MONO;
    const tw = ctx.measureText(text).width;
    ctx.save(); ctx.globalAlpha = .92; ctx.fillStyle = C('--surface');
    L.roundRect(ctx, x, y, tw + 14, 22, 6); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = C('--line'); ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = color || C('--ink'); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 7, y + 11.5); ctx.restore();
  }
  function hatPx(ctx, text, x, y, color, ox, oy) {
    ctx.save(); ctx.font = 'italic 700 17px Georgia,"Times New Roman",serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.strokeStyle = C('--surface'); ctx.strokeText(text, x + ox, y + oy);
    ctx.fillStyle = color; ctx.fillText(text, x + ox, y + oy); ctx.restore();
  }

  /* =====================================================================
   * 2-D stage
   * ===================================================================== */
  function Stage(canvas, o) {
    o = Object.assign({
      range: 3.4,            // world units from the centre to the nearer edge
      unit: 1,               // grid spacing, and the length of the drawn î, ĵ, square and circle
      center: [0, 0],
      height: [400, 330],    // css px, wide / narrow (<560 px) screens
      grid: true, ghost: true, arrows: true, ghostArrows: true,
      square: true,          // the unit square, shaded, with its signed area
      areaLabel: true,
      circle: false,         // the unit circle and its image
      editable: false,       // drag the arrow tips
      snap: 0.1,
      probe: null,           // [x, y]: a draggable point shown as x·î + y·ĵ
      probeSnap: 0.5,
      layer: null,           // {kind:'doodle', strokes, color} | {kind:'points', pts:[[x,y]...], color, colors}
      trails: false,         // dashed line from each point's start to where it is now
      overlay: null,         // {M, color, label, F}: a target map drawn dashed
      dur: 1200,
      draw: null,            // extra drawing hook (ctx, view)
      onPick: null,          // pointer on empty plane: (world, phase) with phase 'down' | 'move' | 'up'
      onSelect: null
    }, o || {});
    canvas.classList.add('stg-canvas');
    const st = {canvas, o};
    let sel = -1, drag = null, drawing = false, hover = false;
    let geo = null;
    timeline(st, 2, interp2, o.dur, () => draw());

    function measure() {
      L.setH(canvas, o.height[0], o.height[1]);
      const r = canvas.getBoundingClientRect(), w = r.width, h = r.height;
      const s = Math.min(w, h) / (2 * o.range);
      geo = {w, h, s, cx: w / 2, cy: h / 2};
      return geo;
    }
    const px = p => [geo.cx + (p[0] - o.center[0]) * geo.s, geo.cy - (p[1] - o.center[1]) * geo.s];
    const world = (x, y) => [(x - geo.cx) / geo.s + o.center[0], -(y - geo.cy) / geo.s + o.center[1]];
    st.px = px; st.world = world;

    function gridLines(ctx, M, N, color, axisColor, lw, alpha) {
      ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha;
      for (let k = -N; k <= N; k++) {
        for (const dir of [0, 1]) {
          const u = o.unit, a = dir ? apply(M, [-N * u, k * u]) : apply(M, [k * u, -N * u]), b = dir ? apply(M, [N * u, k * u]) : apply(M, [k * u, N * u]);
          const A = px(a), B = px(b);
          ctx.strokeStyle = k === 0 ? axisColor : color; ctx.lineWidth = k === 0 ? lw * 1.6 : lw;
          ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
        }
      }
      ctx.restore();
    }
    function nLines(M) {
      const R = Math.hypot(geo.w, geo.h) / 2 / geo.s + Math.hypot(o.center[0], o.center[1]);
      return Math.min(60, Math.ceil(R / o.unit / Math.max(sv2(M)[1], .06)) + 1);
    }
    function poly(ctx, pts, M) {
      ctx.beginPath();
      pts.forEach((p, i) => { const q = px(apply(M, p)); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
    }

    function draw() {
      if (!canvas.isConnected) return;
      measure();
      const {ctx, w, h} = fit(canvas);
      const M = st.M(), view = {ctx, w, h, M, px, world, s: geo.s, st};
      /* ghost: the untouched plane */
      if (o.ghost) {
        const N = Math.ceil((Math.hypot(w, h) / 2 / geo.s + Math.hypot(o.center[0], o.center[1])) / o.unit) + 1;
        gridLines(ctx, eye(2), N, C('--line'), C('--ink-3'), 1, 1);
      }
      /* the moved grid */
      if (o.grid) gridLines(ctx, M, nLines(M), C('--ink-3'), C('--ink-2'), 1, .55);
      /* target to copy */
      if (o.overlay) {
        const ov = o.overlay, oc = C(ov.color || '--ink-2');
        ctx.save(); ctx.setLineDash([5, 5]);
        gridLines(ctx, ov.M, nLines(ov.M), oc, oc, 1, .5);
        ctx.restore();
        if (ov.F) { ctx.save(); ctx.setLineDash([6, 4]); strokes(ctx, ov.F, ov.M, oc, 3); ctx.restore(); }
        if (ov.arrows) {
          ctx.save(); ctx.setLineDash([6, 5]);
          const O = px([0, 0]);
          [[0, '--axis-1'], [1, '--axis-2']].forEach(([j, c]) => { const t = px([ov.M[0][j] * o.unit, ov.M[1][j] * o.unit]); arrow(ctx, O[0], O[1], t[0], t[1], C(c), 2, 11); });
          ctx.restore();
        }
      }
      /* the unit square, shaded by its signed area */
      if (o.square) {
        const d = det2(M), U = o.unit, sq = [[0, 0], [U, 0], [U, U], [0, U]];
        ctx.save();
        poly(ctx, sq, M); ctx.closePath();
        ctx.globalAlpha = d < 0 ? .26 : .18; ctx.fillStyle = C(d < 0 ? '--zero' : '--ink-3'); ctx.fill();
        ctx.globalAlpha = .9; ctx.strokeStyle = C('--ink-2'); ctx.lineWidth = 1.2; ctx.stroke();
        ctx.restore();
        if (o.areaLabel) {
          const c = px(apply(M, [U / 2, U / 2]));
          ctx.save(); ctx.font = '600 12px ' + MONO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = 3; ctx.strokeStyle = C('--surface'); const t = 'area ' + fmt(d);
          ctx.strokeText(t, c[0], c[1]); ctx.fillStyle = C(d < 0 ? '--zero' : '--ink'); ctx.fillText(t, c[0], c[1]); ctx.restore();
        }
      }
      if (o.circle) {
        ctx.save(); ctx.beginPath();
        for (let i = 0; i <= 96; i++) { const a = i / 96 * TAU, q = px(apply(M, [o.unit * Math.cos(a), o.unit * Math.sin(a)])); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }
        ctx.strokeStyle = C('--ink'); ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      }
      /* data layer */
      const lay = o.layer;
      if (lay && lay.kind === 'doodle') strokes(ctx, lay.strokes, M, lay.color ? C(lay.color) : C('--ink'), lay.width || 3);
      if (lay && lay.kind === 'points') {
        const T0 = st.at(Math.max(0, Math.ceil(st.T() - 1e-9) - 1));
        if (o.trails && st.T() > 1e-9) {
          ctx.save(); ctx.strokeStyle = C('--ink-3'); ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.globalAlpha = .6;
          lay.pts.forEach(p => { const a = px(apply(T0, p)), b = px(apply(M, p)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); });
          ctx.restore();
        }
        const r = lay.r || 3, col = C(lay.color || '--accent');
        ctx.save(); ctx.globalAlpha = lay.alpha || .75;
        lay.pts.forEach((p, i) => { const q = px(apply(M, p)); ctx.fillStyle = lay.colors ? C(lay.colors[i]) : col; L.dot(ctx, q[0], q[1], r); });
        ctx.restore();
        if (sel >= 0 && lay.pts[sel]) {
          const q = px(apply(M, lay.pts[sel]));
          ctx.save(); ctx.strokeStyle = C('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q[0], q[1], r + 4, 0, TAU); ctx.stroke(); ctx.restore();
        }
      }
      /* the probe: a point written as x·î + y·ĵ */
      if (o.probe) {
        const [x, y] = o.probe, i1 = [M[0][0], M[1][0]], j1 = [M[0][1], M[1][1]];
        const O = px([0, 0]), A = px([x * i1[0], x * i1[1]]), B = px(apply(M, [x, y]));
        if (Math.abs(x) > 1e-9) arrow(ctx, O[0], O[1], A[0], A[1], C('--axis-1'), 2, 9);
        if (Math.abs(y) > 1e-9) arrow(ctx, A[0], A[1], B[0], B[1], C('--axis-2'), 2, 9);
        ctx.fillStyle = C('--ink'); L.dot(ctx, B[0], B[1], 6);
        ctx.fillStyle = C('--surface'); L.dot(ctx, B[0], B[1], 2.5);
        const im = apply(M, [x, y]);
        L.tagAt(ctx, `(${fmt(x, 1)}, ${fmt(y, 1)}) → (${fmt(im[0], 2)}, ${fmt(im[1], 2)})`, B[0], B[1] + 8, C('--ink'), 6, w - 6);
      }
      /* the two basis arrows */
      if (o.arrows) {
        const O = px([0, 0]);
        if (o.ghostArrows && st.T() > 1e-9) {
          ctx.save(); ctx.globalAlpha = .28;
          arrow(ctx, O[0], O[1], px([o.unit, 0])[0], px([o.unit, 0])[1], C('--axis-1'), 2.5, 10);
          arrow(ctx, O[0], O[1], px([0, o.unit])[0], px([0, o.unit])[1], C('--axis-2'), 2.5, 10);
          ctx.restore();
        }
        const U = o.unit, ti = px([M[0][0] * U, M[1][0] * U]), tj = px([M[0][1] * U, M[1][1] * U]);
        arrow(ctx, O[0], O[1], ti[0], ti[1], C('--axis-1'), 4, 14);
        arrow(ctx, O[0], O[1], tj[0], tj[1], C('--axis-2'), 4, 14);
        const lab = (t, c, txt) => {
          const dx = t[0] - O[0], dy = t[1] - O[1], d = Math.hypot(dx, dy) || 1;
          hatPx(ctx, txt, t[0], t[1], C(c), dx / d * 14 + (d < 20 ? 10 : 0), dy / d * 14 - (d < 20 ? 10 : 0));
        };
        lab(ti, '--axis-1', 'î'); lab(tj, '--axis-2', 'ĵ');
        if (o.editable && st.T() > .999 && !st.playing() && !drag) {
          ctx.save(); ctx.globalAlpha = .9;
          [[ti, '--axis-1'], [tj, '--axis-2']].forEach(([t, c]) => { ctx.strokeStyle = C(c); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(t[0], t[1], 9, 0, TAU); ctx.stroke(); });
          ctx.restore();
        }
      }
      if (o.draw) o.draw(ctx, view);
      /* step label while a staged sequence plays */
      const lb = st.label();
      if (lb && st.n() > 1) chip(ctx, `step ${st.seg()} of ${st.n()} · ${lb}`, 8, 8, C('--ink'));
      else if (lb) chip(ctx, lb, 8, 8, C('--ink'));
    }
    function strokes(ctx, S, M, color, lw) {
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      S.forEach(s => {
        if (!s.length) return;
        ctx.beginPath();
        s.forEach((p, i) => { const q = px(apply(M, p)); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
        if (s.length === 1) { const q = px(apply(M, s[0])); ctx.fillStyle = color; L.dot(ctx, q[0], q[1], lw / 2 + .5); }
        else ctx.stroke();
      });
      ctx.restore();
    }
    st.strokes = strokes;

    /* ---------- pointer ---------- */
    const local = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const snapTo = (v, s) => Math.round(v / s) * s;
    function tipHit(p) {
      const M = st.M();
      const U = o.unit, tips = [px([M[0][0] * U, M[1][0] * U]), px([M[0][1] * U, M[1][1] * U])];
      let best = -1, bd = 22;
      tips.forEach((t, j) => { const d = Math.hypot(t[0] - p[0], t[1] - p[1]); if (d < bd) { bd = d; best = j; } });
      return best;
    }
    function probeHit(p) {
      if (!o.probe) return false;
      const q = px(apply(st.M(), o.probe));
      return Math.hypot(q[0] - p[0], q[1] - p[1]) < 18;
    }
    function pointHit(p) {
      const lay = o.layer; if (!lay || lay.kind !== 'points') return -1;
      const M = st.M(); let best = -1, bd = 10;
      lay.pts.forEach((q, i) => { const a = px(apply(M, q)), d = Math.hypot(a[0] - p[0], a[1] - p[1]); if (d < bd) { bd = d; best = i; } });
      return best;
    }
    function dragArrow(j, p) {
      const w = world(p[0], p[1]), A = st.M();
      A[0][j] = +snapTo(w[0] / o.unit, o.snap).toFixed(4); A[1][j] = +snapTo(w[1] / o.unit, o.snap).toFixed(4);
      st.set(A);
      st.emit('edit', A);
    }
    function dragProbe(p) {
      const Mi = inv2(st.M()); if (!Mi) return;
      const v = apply(Mi, world(p[0], p[1]));
      const lim = o.probeLimit || 6;
      o.probe = [clamp(snapTo(v[0], o.probeSnap), -lim, lim), clamp(snapTo(v[1], o.probeSnap), -lim, lim)];
      draw(); st.emit('probe', o.probe);
    }
    canvas.addEventListener('pointerdown', e => {
      measure();
      const p = local(e);
      if (o.editable && !st.playing() && tipHit(p) >= 0) {
        if (st.T() < .999) st.set(st.M());
        drag = {kind: 'arrow', j: tipHit(p)};
      } else if (probeHit(p)) drag = {kind: 'probe'};
      else if (drawing) {
        const Mi = inv2(st.M()); if (!Mi) return;
        o.layer.strokes.push([apply(Mi, world(p[0], p[1]))]);
        drag = {kind: 'draw'};
      } else {
        const k = pointHit(p);
        if (k >= 0) { st.select(k); if (o.onSelect) o.onSelect(k); st.emit('select', k); return; }
        if (o.onPick) { drag = {kind: 'pick'}; o.onPick(world(p[0], p[1]), 'down', e); }
      }
      if (drag) {
        canvas.classList.add('grabbing');
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
        e.preventDefault();
        if (drag.kind === 'arrow') dragArrow(drag.j, p);
        if (drag.kind === 'probe') dragProbe(p);
      }
    });
    canvas.addEventListener('pointermove', e => {
      const p = local(e);
      if (!drag) {
        if (!geo) return;
        const can = drawing ? 'draw' : ((o.editable && !st.playing() && tipHit(p) >= 0) || probeHit(p)) ? 'grab' : '';
        canvas.classList.toggle('can-grab', can === 'grab'); canvas.classList.toggle('can-draw', can === 'draw');
        return;
      }
      if (drag.kind === 'arrow') dragArrow(drag.j, p);
      else if (drag.kind === 'probe') dragProbe(p);
      else if (drag.kind === 'draw') {
        const Mi = inv2(st.M()); if (!Mi) return;
        const s = o.layer.strokes[o.layer.strokes.length - 1], q = apply(Mi, world(p[0], p[1])), last = s[s.length - 1];
        if (Math.hypot(q[0] - last[0], q[1] - last[1]) * geo.s > 2.5) { s.push(q); draw(); }
      } else if (drag.kind === 'pick' && o.onPick) o.onPick(world(p[0], p[1]), 'move', e);
    });
    const end = e => {
      if (!drag) return;
      const k = drag.kind; drag = null; canvas.classList.remove('grabbing');
      if (k === 'pick' && o.onPick) o.onPick(world(...local(e)), 'up', e);
      if (k === 'draw') st.emit('drew');
      draw();
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);

    st.select = k => { sel = k; draw(); };
    st.selected = () => sel;
    st.setLayer = lay => { o.layer = lay; sel = -1; draw(); };
    st.setOverlay = ov => { o.overlay = ov; draw(); };
    st.setProbe = p => { o.probe = p; draw(); };
    st.drawMode = on => { drawing = !!on; canvas.classList.toggle('can-draw', drawing); };
    st.drawing = () => drawing;
    st.redraw = draw;
    redraws.push(draw);
    draw();
    return st;
  }

  /* =====================================================================
   * 3-D stage: orthographic, z up, drag to orbit, double-click to reset
   * ===================================================================== */
  function Stage3(canvas, o) {
    o = Object.assign({
      range: 2.1, height: [420, 340], yaw: -0.62, pitch: 0.46, target: [0.5, 0.5, 0.4],
      floor: 3, floorGrid: true, cube: true, points: [], drops: true, dur: 1200, draw: null,
      axes: null,            // {names: [x, y, z], color, len}: named measurement axes instead of î, ĵ, k̂; false: none
      grab: null             // grab(pointerEvent) → true when the page takes this drag itself (no orbit)
    }, o || {});
    canvas.classList.add('stg-canvas', 'can-grab');
    const st = {canvas, o};
    const cam = {yaw: o.yaw, pitch: o.pitch};
    let geo = null, camStop = null;
    timeline(st, 3, interp3, o.dur, () => draw());

    function measure() {
      L.setH(canvas, o.height[0], o.height[1]);
      const r = canvas.getBoundingClientRect();
      geo = {w: r.width, h: r.height, s: Math.min(r.width, r.height) / (2 * o.range)};
    }
    /* world → [screen x, screen y, depth (bigger is farther)] */
    function proj(p) {
      const x = p[0] - o.target[0], y = p[1] - o.target[1], z = p[2] - o.target[2];
      const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
      const x1 = x * cy - y * sy, y1 = x * sy + y * cy;
      const up = z * cp + y1 * sp, depth = y1 * cp - z * sp;
      return [geo.w / 2 + x1 * geo.s, geo.h / 2 - up * geo.s, depth];
    }
    st.proj = proj;
    const CUBE = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
    const EDGES = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    const FACES = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];

    function draw() {
      if (!canvas.isConnected) return;
      measure();
      const {ctx, w, h} = fit(canvas), M = st.M();
      const line = (a, b, color, lw, dash, alpha) => {
        const A = proj(a), B = proj(b);
        ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw || 1; if (dash) ctx.setLineDash(dash); if (alpha != null) ctx.globalAlpha = alpha;
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); ctx.restore();
      };
      /* the floor, z = 0: where 3-D casts its shadow */
      const F = o.floor;
      if (o.floorGrid) {
      ctx.save(); ctx.beginPath();
      [[-F, -F, 0], [F, -F, 0], [F, F, 0], [-F, F, 0]].map(proj).forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]));
      ctx.closePath(); ctx.fillStyle = C('--surface-2'); ctx.globalAlpha = .7; ctx.fill(); ctx.restore();
      for (let k = -F; k <= F; k++) {
        line([k, -F, 0], [k, F, 0], C(k === 0 ? '--ink-3' : '--line'), k === 0 ? 1.4 : 1);
        line([-F, k, 0], [F, k, 0], C(k === 0 ? '--ink-3' : '--line'), k === 0 ? 1.4 : 1);
      }
      line([0, 0, 0], [0, 0, F * .8], C('--ink-3'), 1.2, [2, 4]);
      }
      /* drop lines from where things started this move */
      const seg = st.seg(), key = st.keys()[seg] || {};
      const M0 = st.at(Math.max(0, seg - 1));
      const dropping = o.drops && key.drop && st.T() > seg - 1 + 1e-6;
      const mv = p => apply(M, p);
      if (dropping) {
        const pts = (o.cube ? CUBE : []).concat(o.points.map(p => p.p));
        pts.forEach(p => line(apply(M0, p), mv(p), C('--ink-3'), 1, [3, 3], .9));
      }
      /* the cube, faces faint, edges solid */
      if (o.cube) {
        const V = CUBE.map(mv), P = V.map(proj), d = det3(M);
        ctx.save(); ctx.fillStyle = C(d < -1e-9 ? '--zero' : '--ink-3'); ctx.globalAlpha = .07;
        FACES.forEach(f => { ctx.beginPath(); f.forEach((i, k) => k ? ctx.lineTo(P[i][0], P[i][1]) : ctx.moveTo(P[i][0], P[i][1])); ctx.closePath(); ctx.fill(); });
        ctx.restore();
        EDGES.forEach(([a, b]) => { if (a === 0 && (b === 1 || b === 3 || b === 4)) return; line(V[a], V[b], C('--ink-2'), 1.4, null, .85); });
      }
      /* points, far ones first */
      const pts = o.points.map(p => { const q = proj(mv(p.p)); return {q, c: p.c, r: p.r}; }).sort((a, b) => b.q[2] - a.q[2]);
      ctx.save(); ctx.globalAlpha = o.pointAlpha || 1;
      pts.forEach(p => { ctx.fillStyle = C(p.c || '--accent'); L.dot(ctx, p.q[0], p.q[1], p.r || 4); });
      ctx.restore();
      /* the three basis arrows, or named measurement axes */
      const O = proj([0, 0, 0]);
      if (o.axes === false) { /* no axes at all */ }
      else if (o.axes) {
        const AL = o.axes.len || 1, col = C(o.axes.color || '--ink-2');
        [0, 1, 2].forEach(j => {
          const a = proj([-AL * M[0][j], -AL * M[1][j], -AL * M[2][j]]), b = proj([AL * M[0][j], AL * M[1][j], AL * M[2][j]]);
          ctx.save(); ctx.strokeStyle = col; ctx.globalAlpha = .55; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore();
          if (Math.hypot(b[0] - O[0], b[1] - O[1]) > 12) L.tag(ctx, o.axes.names[j], b[0] + 4, b[1] - 8, col);
        });
      } else
      [['--axis-1', 0, 'î'], ['--axis-2', 1, 'ĵ'], ['--axis-3', 2, 'k̂']].map(([c, j, t]) => ({c, t, tip: proj([M[0][j], M[1][j], M[2][j]])}))
        .sort((a, b) => b.tip[2] - a.tip[2])
        .forEach(a => {
          arrow(ctx, O[0], O[1], a.tip[0], a.tip[1], C(a.c), 3.5, 13);
          const dx = a.tip[0] - O[0], dy = a.tip[1] - O[1], d = Math.hypot(dx, dy) || 1;
          hatPx(ctx, a.t, a.tip[0], a.tip[1], C(a.c), dx / d * 14 + (d < 20 ? 12 : 0), dy / d * 14 - (d < 20 ? 6 : 0));
        });
      if (o.draw) o.draw(ctx, {ctx, w, h, M, proj, st});
      const lb = st.label();
      if (lb) chip(ctx, st.n() > 1 ? `step ${st.seg()} of ${st.n()} · ${lb}` : lb, 8, 8, C('--ink'));
    }

    /* orbit */
    let drag = null;
    canvas.addEventListener('pointerdown', e => {
      if (o.grab && o.grab(e)) return;
      if (camStop) camStop();
      drag = {x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch};
      canvas.classList.add('grabbing');
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    });
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      cam.yaw = drag.yaw - (e.clientX - drag.x) * .01;
      cam.pitch = clamp(drag.pitch + (e.clientY - drag.y) * .01, -.25, Math.PI / 2);
      draw();
    });
    const end = () => { drag = null; canvas.classList.remove('grabbing'); };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    st.look = (yaw, pitch, ms) => {
      if (camStop) camStop();
      const a = {yaw: cam.yaw, pitch: cam.pitch}, t0 = performance.now(), d = RM ? 0 : (ms || 900);
      const f = now => {
        const u = d ? Math.min(1, (now - t0) / d) : 1, e = ease(u);
        cam.yaw = a.yaw + (yaw - a.yaw) * e; cam.pitch = a.pitch + (pitch - a.pitch) * e; draw();
        camStop = u < 1 ? nextFrame(f) : null;
      };
      camStop = nextFrame(f);
    };
    canvas.addEventListener('dblclick', () => st.look(o.yaw, o.pitch));
    st.cam = cam;
    st.setPoints = p => { o.points = p; draw(); };
    st.redraw = draw;
    redraws.push(draw);
    draw();
    return st;
  }

  /* =====================================================================
   * Matrix readout: live while things move; type an entry and it animates
   * ===================================================================== */
  function matrixUI(el, st, opt) {
    opt = Object.assign({name: 'A', editable: true, det: false, digits: 2}, opt || {});
    el.classList.add('stg-mx');
    const n = 2, cells = [];
    const br = document.createElement('span'); br.className = 'stg-br';
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const c = document.createElement(opt.editable ? 'input' : 'span');
      c.className = 'c' + (j + 1);
      if (opt.editable) {
        c.type = 'text'; c.inputMode = 'decimal'; c.autocomplete = 'off'; c.spellcheck = false;
        c.setAttribute('aria-label', `row ${i + 1}, column ${j + 1}`);
        const commit = () => {
          const v = parseNum(c.value); if (v == null) { sync(); return; }
          const A = st.target(); A[i][j] = clamp(v, -9, 9); st.go(A); st.emit('edit', A);
        };
        c.addEventListener('change', commit);
        c.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); c.blur(); } });
      }
      cells.push({c, i, j}); br.appendChild(c);
    }
    el.innerHTML = '';
    if (opt.name) { const nm = document.createElement('span'); nm.className = 'stg-mxname'; nm.textContent = opt.name + ' ='; el.appendChild(nm); }
    el.appendChild(br);
    let dt = null;
    if (opt.det) { dt = document.createElement('span'); dt.className = 'stg-det'; el.appendChild(dt); }
    function sync() {
      const M = st.M();
      cells.forEach(({c, i, j}) => {
        const t = fmt(M[i][j], opt.digits);
        if (opt.editable) { if (document.activeElement !== c && c.value !== t) c.value = t; }
        else if (c.textContent !== t) c.textContent = t;
      });
      if (dt) { const d = det2(M); dt.innerHTML = `det = <b>${fmt(d)}</b>`; }
    }
    st.on('frame', sync); sync();
    return {sync};
  }

  /* =====================================================================
   * Controls: play / pause, step back and forward, and the scrubber.
   * Pass several stages to drive them together (the first one leads).
   * ===================================================================== */
  function controls(el, stages, opt) {
    opt = opt || {};
    const S = Array.isArray(stages) ? stages : [stages], lead = S[0];
    el.classList.add('stg-ctl');
    el.innerHTML = `<button class="btn primary stg-play" type="button">▶ Play</button>` +
      `<button class="btn stg-step" type="button" aria-label="Step back">◀ step</button>` +
      `<button class="btn stg-step" type="button" aria-label="Step forward">step ▶</button>` +
      `<input type="range" min="0" max="1" step="0.001" value="0" aria-label="Scrub through the motion">` +
      `<span class="stg-lab" aria-live="off"></span>`;
    const [bp, bb, bf] = el.querySelectorAll('button'), sc = el.querySelector('input'), lab = el.querySelector('.stg-lab');
    const all = f => S.forEach(f);
    function sync() {
      const n = lead.n();
      if (+sc.max !== Math.max(1, n)) sc.max = Math.max(1, n);
      if (document.activeElement !== sc || lead.playing()) sc.value = lead.T();
      bp.textContent = lead.playing() ? '❚❚ Pause' : (lead.T() >= n - 1e-6 && n > 0 ? '↺ Replay' : '▶ Play');
      const t = lead.T(), lb = lead.label();
      lab.textContent = n > 1 ? `step ${lb ? lead.seg() : 0} of ${n}${lb ? ' · ' + lb : ''}` : `t = ${(t).toFixed(2)}`;
      bb.disabled = t <= 1e-6; bf.disabled = t >= n - 1e-6;
      if (opt.onSync) opt.onSync(t);
    }
    bp.addEventListener('click', () => {
      if (lead.playing()) { all(s => s.stop()); sync(); return; }
      const n = lead.n(), from = lead.T() >= n - 1e-6 ? 0 : lead.T();
      all(s => { s.setT(from); s.runTo(s.n()); });
      if (opt.onPlay) opt.onPlay();
    });
    bb.addEventListener('click', () => { const t = Math.ceil(lead.T() - 1e-6) - 1; all(s => s.runTo(Math.max(0, t))); });
    bf.addEventListener('click', () => { const t = Math.floor(lead.T() + 1e-6) + 1; all(s => s.runTo(Math.min(s.n(), t))); });
    sc.addEventListener('input', () => { all(s => { s.stop(); s.setT(+sc.value); }); });
    lead.on('frame', sync); lead.on('path', sync);
    sync();
    return {sync, el};
  }

  /* clicking a point on one stage highlights it on the others */
  function link(stages) {
    stages.forEach(s => s.on('select', k => stages.forEach(t => { if (t !== s) t.select(k); })));
  }

  /* a bare timeline with no stage, for steps drawn by hand: frame() redraws; keys carry labels */
  function Timeline(frame, dur) {
    const tl = {};
    timeline(tl, 1, (P, Q, u) => [[u]], dur || 1200, () => frame(tl));
    return tl;
  }

  XP.stage = {Stage, Stage3, Timeline, matrixUI, controls, link, nextFrame, ease,
    m: {eye, copy, mul, apply, det2, det3, inv2, lerp, rot2, rot3, axisAngle3, sv2, interp2, ease, fmt, parseNum}};
})();
